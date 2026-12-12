import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const adminToken = jwt.sign(
  { sub: "delete-event-admin", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const userToken = jwt.sign(
  { sub: "delete-event-user", role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const eventTemplate = {
  name: "Delete Test Event",
  venue: "Test Venue",
  category: "concert",
  dateTime: "2099-06-15T18:30:00.000Z",
  ticketPrice: 100,
  seatsAvailable: 10,
};

async function createEvent(eventCode: string, seatsAvailable = 10) {
  return request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ ...eventTemplate, eventCode, seatsAvailable });
}

describe("DELETE /api/events/:id", () => {
  it("allows an admin to delete an event and removes it from the listing", async () => {
    const created = await createEvent("DELETE-SUCCESS");
    expect(created.status).toBe(201);

    const deleted = await request(app)
      .delete(`/api/events/${created.body.event._id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(deleted.status).toBe(200);

    const listed = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(listed.status).toBe(200);
    expect(
      listed.body.events.some(
        (event: { eventCode: string }) =>
          event.eventCode === "DELETE-SUCCESS",
      ),
    ).toBe(false);
  });

  it("rejects a non-admin with 403", async () => {
    const response = await request(app)
      .delete("/api/events/0123456789abcdef01234567")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(403);
  });

  it("rejects a missing token with 401", async () => {
    const response = await request(app).delete(
      "/api/events/0123456789abcdef01234567",
    );

    expect(response.status).toBe(401);
  });

  it("returns 404 for an unknown event id", async () => {
    const response = await request(app)
      .delete("/api/events/000000000000000000000000")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/event not found/i);
  });

  it("returns 400 for an invalid event id", async () => {
    const response = await request(app)
      .delete("/api/events/not-an-objectid")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
  });

  it("blocks deletion with 409 and preserves confirmed bookings", async () => {
    const created = await createEvent("DELETE-WITH-BOOKING", 4);
    expect(created.status).toBe(201);

    const booked = await request(app)
      .post(`/api/events/${created.body.event._id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });
    expect(booked.status).toBe(201);

    const deleted = await request(app)
      .delete(`/api/events/${created.body.event._id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(deleted.status).toBe(409);
    expect(deleted.body.message).toMatch(/confirmed booking/i);

    const listed = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(listed.body.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          eventCode: "DELETE-WITH-BOOKING",
          seatsAvailable: 2,
        }),
      ]),
    );

    const bookings = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);
    expect(bookings.body.bookings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          status: "confirmed",
          totalPrice: 200,
        }),
      ]),
    );
  });
});
