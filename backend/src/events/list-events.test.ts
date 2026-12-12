import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const adminToken = jwt.sign(
  { sub: "admin-id", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const eventTemplate = {
  name: "Conference",
  venue: "Tech Hall",
  category: "conference",
  ticketPrice: 500,
  seatsAvailable: 100,
};

describe("GET /api/events", () => {
  it("returns only upcoming events sorted by date", async () => {
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventTemplate,
        eventCode: "UPCOMING-LATER",
        dateTime: "2099-06-20T18:30:00.000Z",
      });

    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventTemplate,
        eventCode: "PAST-EVENT",
        dateTime: "2020-01-01T18:30:00.000Z",
      });

    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventTemplate,
        eventCode: "UPCOMING-SOONER",
        dateTime: "2099-05-20T18:30:00.000Z",
      });

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.events)).toBe(true);
    expect(response.body.events).toHaveLength(2);
    expect(response.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      "UPCOMING-SOONER",
      "UPCOMING-LATER",
    ]);
  }, 15000);
});
