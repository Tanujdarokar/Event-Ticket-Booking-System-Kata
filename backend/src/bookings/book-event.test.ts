import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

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

describe("POST /api/events/:id/book", () => {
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
