import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";
import { eventRepository } from "../repositories/event.repository";

export const userId = "booking-rules-user-id";

export const userToken = jwt.sign(
  { sub: userId, role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

export const adminToken = jwt.sign(
  { sub: "booking-rules-admin-id", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const eventTemplate = {
  name: "Booking Rules Event",
  venue: "Test Venue",
  category: "concert",
  dateTime: "2099-06-15T18:30:00.000Z",
  ticketPrice: 125,
  seatsAvailable: 5,
};

export async function createEvent(
  eventCode: string,
  overrides: Partial<typeof eventTemplate> = {},
) {
  const response = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ ...eventTemplate, ...overrides, eventCode });

  expect(response.status).toBe(201);
  return response.body.event as {
    _id: string;
    eventCode: string;
    seatsAvailable: number;
  };
}

export async function book(eventId: string, body: object) {
  return request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send(body);
}

export async function getSeatsAvailable(eventId: string): Promise<number> {
  const event = await eventRepository.findById(eventId);
  expect(event).not.toBeNull();
  if (!event) {
    throw new Error(`Event ${eventId} was not found`);
  }
  return event.seatsAvailable;
}

export { request, app, eventTemplate };
