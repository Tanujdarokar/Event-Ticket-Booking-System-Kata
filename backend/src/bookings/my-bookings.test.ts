import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const adminToken = jwt.sign(
  { sub: "my-bookings-admin", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const firstUserToken = jwt.sign(
  { sub: "first-bookings-user", role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const secondUserToken = jwt.sign(
  { sub: "second-bookings-user", role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

async function createEvent(eventCode: string) {
  return request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      eventCode,
      name: `Event ${eventCode}`,
      venue: "My Bookings Venue",
      category: "conference",
      dateTime: "2099-10-20T18:30:00.000Z",
      ticketPrice: 400,
      seatsAvailable: 50,
    });
}

describe("GET /api/bookings/me", () => {
  it("returns only the caller bookings with event details", async () => {
    const firstEvent = await createEvent("MY-BOOKING-FIRST");
    const secondEvent = await createEvent("MY-BOOKING-SECOND");

    expect(firstEvent.status).toBe(201);
    expect(secondEvent.status).toBe(201);

    await request(app)
      .post(`/api/events/${firstEvent.body.event._id}/book`)
      .set("Authorization", `Bearer ${firstUserToken}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${secondEvent.body.event._id}/book`)
      .set("Authorization", `Bearer ${secondUserToken}`)
      .send({ tickets: 1 });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${firstUserToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0]).toEqual(
      expect.objectContaining({
        user: "first-bookings-user",
        tickets: 2,
        status: "confirmed",
      }),
    );
    expect(response.body.bookings[0].event).toEqual(
      expect.objectContaining({
        eventCode: "MY-BOOKING-FIRST",
        name: "Event MY-BOOKING-FIRST",
      }),
    );
  }, 15000);
});
