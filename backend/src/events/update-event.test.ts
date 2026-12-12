import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const adminToken = jwt.sign(
  { sub: "update-event-admin", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const userToken = jwt.sign(
  { sub: "update-event-user", role: "user" },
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
  it("rejects a non-admin with 403", async () => {
    const response = await request(app)
      .put("/api/events/0123456789abcdef01234567")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ ...eventTemplate, eventCode: "UPDATE-NON-ADMIN" });

    expect(response.status).toBe(403);
  });

  it("rejects a missing token with 401", async () => {
    const response = await request(app)
      .put("/api/events/0123456789abcdef01234567")
      .send({ ...eventTemplate, eventCode: "UPDATE-NO-TOKEN" });

    expect(response.status).toBe(401);
  });

  it("returns 404 for an unknown event id", async () => {
    const response = await request(app)
      .put("/api/events/000000000000000000000000")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...eventTemplate, eventCode: "UPDATE-UNKNOWN" });

    expect(response.status).toBe(404);
  });

  it("returns 400 for an invalid event id", async () => {
    const response = await request(app)
      .put("/api/events/not-an-objectid")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...eventTemplate, eventCode: "UPDATE-INVALID-ID" });

    expect(response.status).toBe(400);
  });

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

  it("returns the updated event after a successful update", async () => {
    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...eventTemplate, eventCode: "UPDATE-SUCCESS" });

    expect(created.status).toBe(201);

    const updated = await request(app)
      .put(`/api/events/${created.body.event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventTemplate,
        eventCode: "UPDATE-SUCCESS",
        name: "Updated Test Event",
        ticketPrice: 125,
      });

    expect(updated.status).toBe(200);
    expect(updated.body.event).toEqual(
      expect.objectContaining({
        _id: created.body.event._id,
        eventCode: "UPDATE-SUCCESS",
        name: "Updated Test Event",
        ticketPrice: 125,
      }),
    );
  });

  it("preserves existing booking totalPrice after the event price changes", async () => {
    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventTemplate,
        eventCode: "UPDATE-PRICE-SNAPSHOT",
        ticketPrice: 100,
      });

    expect(created.status).toBe(201);

    const booked = await request(app)
      .post(`/api/events/${created.body.event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(booked.status).toBe(201);
    expect(booked.body.booking.totalPrice).toBe(200);

    const updated = await request(app)
      .put(`/api/events/${created.body.event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventTemplate,
        eventCode: "UPDATE-PRICE-SNAPSHOT",
        ticketPrice: 250,
      });

    expect(updated.status).toBe(200);

    const bookings = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(bookings.status).toBe(200);
    expect(bookings.body.bookings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ totalPrice: 200 }),
      ]),
    );
  });
});
