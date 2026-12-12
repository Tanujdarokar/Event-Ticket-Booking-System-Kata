import { execFile, spawn } from "node:child_process";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import path from "node:path";
import { once } from "node:events";
import { promisify } from "node:util";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const execFileAsync = promisify(execFile);

const userToken = jwt.sign(
  { sub: "booking-user-id", role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const adminToken = jwt.sign(
  { sub: "booking-admin-id", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

let concurrentServer: ChildProcessWithoutNullStreams | undefined;
let concurrentServerUrl: string;

async function startConcurrentServer(): Promise<string> {
  const testMongoUri = process.env.TEST_MONGO_URI;
  if (!testMongoUri) {
    throw new Error("TEST_MONGO_URI must be set to run tests");
  }

  const backendRoot = path.resolve(__dirname, "../..");
  const serverScript = path.resolve(__dirname, "../test/concurrent-booking-server.ts");

  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ["-r", "tsx/cjs", serverScript],
      {
        cwd: backendRoot,
        env: {
          ...process.env,
          NODE_ENV: "test-server",
          MONGO_URI: testMongoUri,
          JWT_SECRET: process.env.JWT_SECRET,
          PORT: "0",
        },
        stdio: "pipe",
      },
    );
    concurrentServer = child;
    let output = "";
    let errorOutput = "";
    const timeout = setTimeout(() => {
      reject(new Error(`Concurrent booking server did not start: ${errorOutput}`));
      child.kill();
    }, 30_000);

    child.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString();
      const match = output.match(/CONCURRENT_SERVER_READY:(\d+)/);
      if (match) {
        clearTimeout(timeout);
        resolve(`http://127.0.0.1:${match[1]}`);
      }
    });
    child.stderr.on("data", (chunk: Buffer) => {
      errorOutput += chunk.toString();
    });
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timeout);
      reject(
        new Error(
          `Concurrent booking server exited with ${code}: ${errorOutput}`,
        ),
      );
    });
  });
}

async function apiRequest(
  route: string,
  options: {
    method?: string;
    token?: string;
    body?: Record<string, unknown>;
  } = {},
) {
  const response = await fetch(`${concurrentServerUrl}${route}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  return { status: response.status, body: await response.json() };
}

beforeAll(async () => {
  concurrentServerUrl = await startConcurrentServer();
}, 35_000);

afterAll(async () => {
  if (concurrentServer && concurrentServer.exitCode === null) {
    const stopped = once(concurrentServer, "exit");
    concurrentServer.kill();
    await stopped;
  }
}, 10_000);

describe("POST /api/events/:id/book", () => {
  it(
    "allows only two of five concurrent users to book two seats across ten runs",
    async () => {
      const users = await Promise.all(
        Array.from({ length: 5 }, async (_, index) => {
          const registered = await apiRequest("/api/auth/register", {
            method: "POST",
            body: {
              name: `Concurrent User ${index}`,
              email: `concurrent-user-${index}@example.com`,
              password: "password123",
            },
          });

          expect(registered.status).toBe(201);
          const login = await apiRequest("/api/auth/login", {
            method: "POST",
            body: {
              email: `concurrent-user-${index}@example.com`,
              password: "password123",
            },
          });
          expect(login.status).toBe(200);
          return {
            token: login.body.token as string,
            userId: registered.body.user.id as string,
          };
        }),
      );

      for (let attempt = 0; attempt < 10; attempt += 1) {
        const created = await apiRequest("/api/events", {
          method: "POST",
          token: adminToken,
          body: {
            eventCode: `BOOK-CONCURRENT-${attempt}`,
            name: "Concurrent Booking Event",
            venue: "Test Venue",
            category: "concert",
            dateTime: "2099-09-20T18:30:00.000Z",
            ticketPrice: 300,
            seatsAvailable: 2,
          },
        });

        expect(created.status).toBe(201);
        const eventId = created.body.event._id;

        const responses = await Promise.all(
          users.map(({ token }) =>
            apiRequest(`/api/events/${eventId}/book`, {
              method: "POST",
              token,
              body: { tickets: 1 },
            }),
          ),
        );

        expect(responses.filter((response) => response.status === 201)).toHaveLength(2);
        expect(
          responses.filter((response) => [400, 409].includes(response.status)),
        ).toHaveLength(3);

        const eventList = await apiRequest("/api/events", {
          token: adminToken,
        });
        const event = eventList.body.events.find(
          (listedEvent: { _id: string }) => listedEvent._id === eventId,
        );
        const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
        const bookingsByUser = await Promise.all(
          users.map(async ({ userId }) => {
            const { stdout } = await execFileAsync(
              process.execPath,
              [
                helper,
                process.env.TEST_MONGO_URI as string,
                "find-my-bookings",
                JSON.stringify({ userId }),
              ],
              { encoding: "utf8" },
            );
            return JSON.parse(stdout) as Array<{
              status: string;
              event: { _id: string } | null;
            }>;
          }),
        );
        const confirmedBookings = bookingsByUser
          .flat()
          .filter(
            (booking) =>
              booking.status === "confirmed" &&
              booking.event?._id === eventId,
          ).length;

        expect(event?.seatsAvailable).toBe(0);
        expect(confirmedBookings).toBe(2);
      }
    },
    120_000,
  );

  it("decreases seats and saves a confirmed booking", async () => {
    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventCode: "BOOK-HAPPY",
        name: "Booking Test Event",
        venue: "Test Venue",
        category: "concert",
        dateTime: "2099-08-20T18:30:00.000Z",
        ticketPrice: 250,
        seatsAvailable: 100,
      });

    expect(created.status).toBe(201);
    const eventId = created.body.event._id;

    const booked = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(booked.status).toBe(201);
    expect(booked.body.booking).toEqual(
      expect.objectContaining({
        event: eventId,
        tickets: 3,
        status: "confirmed",
      }),
    );

    const listed = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);
    const updatedEvent = listed.body.events.find(
      (event: { eventCode: string }) => event.eventCode === "BOOK-HAPPY",
    );

    expect(updatedEvent.seatsAvailable).toBe(97);
  });
});

describe("GET /api/bookings/me", () => {
  it("lists the authenticated user's confirmed bookings from the production path", async () => {
    const email = "my-bookings-user@example.com";
    const password = "password123";
    const registered = await apiRequest("/api/auth/register", {
      method: "POST",
      body: { name: "Bookings User", email, password },
    });
    expect(registered.status).toBe(201);

    const login = await apiRequest("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    expect(login.status).toBe(200);
    const token = login.body.token as string;

    const created = await apiRequest("/api/events", {
      method: "POST",
      token: adminToken,
      body: {
        eventCode: "MY-BOOKINGS-PRODUCTION",
        name: "Production Booking List Event",
        venue: "Test Venue",
        category: "concert",
        dateTime: "2099-09-20T18:30:00.000Z",
        ticketPrice: 300,
        seatsAvailable: 2,
      },
    });
    expect(created.status).toBe(201);

    const eventId = created.body.event._id as string;
    const booking = await apiRequest(`/api/events/${eventId}/book`, {
      method: "POST",
      token,
      body: { tickets: 1 },
    });
    expect(booking.status).toBe(201);

    const response = await apiRequest("/api/bookings/me", { token });

    expect(response.status).toBe(200);
    expect(response.body.bookings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          event: expect.objectContaining({ _id: eventId }),
          tickets: 1,
          status: "confirmed",
        }),
      ]),
    );
  }, 30_000);
});
