import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const adminToken = jwt.sign(
  { sub: "add-seats-admin", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const userToken = jwt.sign(
  { sub: "add-seats-user", role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const eventTemplate = {
  name: "Add Seats Test Event",
  venue: "Test Venue",
  category: "concert",
  dateTime: "2099-06-15T18:30:00.000Z",
  ticketPrice: 100,
  seatsAvailable: 7,
};

async function createEvent(eventCode: string) {
  return request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ ...eventTemplate, eventCode });
}

describe("POST /api/events/:id/add-seats", () => {
  it("allows an admin to add seats and increases availability by that amount", async () => {
    const created = await createEvent("ADD-SEATS-SUCCESS");
    expect(created.status).toBe(201);

    const added = await request(app)
      .post(`/api/events/${created.body.event._id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 5 });

    expect(added.status).toBe(200);

    const listed = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(listed.status).toBe(200);
    expect(listed.body.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          eventCode: "ADD-SEATS-SUCCESS",
          seatsAvailable: 12,
        }),
      ]),
    );
  });

  it("rejects a non-admin with 403", async () => {
    const response = await request(app)
      .post("/api/events/0123456789abcdef01234567/add-seats")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 1 });

    expect(response.status).toBe(403);
  });

  it("rejects a missing token with 401", async () => {
    const response = await request(app)
      .post("/api/events/0123456789abcdef01234567/add-seats")
      .send({ seats: 1 });

    expect(response.status).toBe(401);
  });

  it.each([
    ["zero", { seats: 0 }],
    ["a negative number", { seats: -5 }],
    ["a fraction", { seats: 2.5 }],
    ["a non-numeric string", { seats: "abc" }],
    ["null", { seats: null }],
    ["a missing value", {}],
  ])("rejects %s with 400", async (_inputDescription, body) => {
    const created = await createEvent("ADD-SEATS-INVALID");
    expect(created.status).toBe(201);

    const response = await request(app)
      .post(`/api/events/${created.body.event._id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(body);

    expect(response.status).toBe(400);

    const listed = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(
      listed.body.events.find(
        (event: { eventCode: string }) =>
          event.eventCode === "ADD-SEATS-INVALID",
      ).seatsAvailable,
    ).toBe(7);
  });

  it("returns 404 for an unknown event id", async () => {
    const response = await request(app)
      .post("/api/events/000000000000000000000000/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 1 });

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/event not found/i);
  });

  it("returns 400 for an invalid event id", async () => {
    const response = await request(app)
      .post("/api/events/not-an-objectid/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 1 });

    expect(response.status).toBe(400);
  });
});
