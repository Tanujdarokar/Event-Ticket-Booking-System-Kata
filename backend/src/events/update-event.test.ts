import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const adminToken = jwt.sign(
  { sub: "update-event-admin", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const eventTemplate = {
  name: "Update Test Event",
  venue: "Test Venue",
  category: "concert",
  dateTime: "2099-06-15T18:30:00.000Z",
  ticketPrice: 100,
  seatsAvailable: 10,
};

describe("PUT /api/events/:id", () => {
  it("rejects an eventCode already used by another event", async () => {
    const first = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...eventTemplate, eventCode: "UPDATE-FIRST" });

    const second = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...eventTemplate, eventCode: "UPDATE-SECOND" });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);

    const response = await request(app)
      .put(`/api/events/${second.body.event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...eventTemplate, eventCode: "UPDATE-FIRST" });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/event.*code.*exists|duplicate/i);
  });
});
