import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const adminToken = jwt.sign(
  { sub: "admin-id", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const userToken = jwt.sign(
  { sub: "user-id", role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const validEvent = {
  eventCode: "EVT-001",
  name: "TypeScript Conference",
  venue: "Tech Hall",
  category: "conference",
  dateTime: "2099-06-15T18:30:00.000Z",
  ticketPrice: 499,
  seatsAvailable: 120,
};

describe("POST /api/events", () => {
  it("allows an admin to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.status).toBe(201);
    expect(response.body.event).toEqual(
      expect.objectContaining({
        eventCode: "EVT-001",
        name: "TypeScript Conference",
        category: "conference",
      }),
    );
  });

  it("rejects a non-admin with 403", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(validEvent);

    expect(response.status).toBe(403);
  });

  it("rejects a missing token with 401", async () => {
    const response = await request(app).post("/api/events").send(validEvent);

    expect(response.status).toBe(401);
  });

  it("rejects missing or invalid required fields", async () => {
    const missingFields = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ eventCode: "EVT-002" });

    expect(missingFields.status).toBe(400);
    expect(missingFields.body.message).toMatch(/required/i);

    const invalidFields = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        eventCode: "EVT-003",
        category: "invalid",
        ticketPrice: -1,
        seatsAvailable: 0,
      });

    expect(invalidFields.status).toBe(400);
  });

  it("rejects a duplicate eventCode", async () => {
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        name: "Duplicate Conference",
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/event.*code.*exists|duplicate/i);
  });
});
