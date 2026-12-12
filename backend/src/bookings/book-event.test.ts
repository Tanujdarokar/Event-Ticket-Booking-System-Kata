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
  it("allows only one of two users to book the last seat", async () => {
    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventCode: "BOOK-CONCURRENT",
        name: "Concurrent Booking Event",
        venue: "Test Venue",
        category: "concert",
        dateTime: "2099-09-20T18:30:00.000Z",
        ticketPrice: 300,
        seatsAvailable: 1,
      });

    expect(created.status).toBe(201);
    const eventId = created.body.event._id;

    const secondUserToken = jwt.sign(
      { sub: "second-booking-user-id", role: "user" },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" },
    );

    const [first, second] = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 1 }),
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${secondUserToken}`)
        .send({ tickets: 1 }),
    ]);

    expect(
      [first.status, second.status].sort((left, right) => left - right),
    ).toEqual([201, 400]);
  });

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
