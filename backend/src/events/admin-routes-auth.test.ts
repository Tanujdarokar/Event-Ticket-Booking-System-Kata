import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const userToken = jwt.sign(
  { sub: "admin-route-auth-user", role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const eventId = "0123456789abcdef01234567";

const adminRoutes = [
  {
    route: "POST /api/events",
    call: (token?: string) => {
      const test = request(app).post("/api/events").send({
        eventCode: "AUTH-CHECK",
        name: "Authorization Check",
        venue: "Test Venue",
        category: "concert",
        dateTime: "2099-06-15T18:30:00.000Z",
        ticketPrice: 100,
        seatsAvailable: 10,
      });
      return token ? test.set("Authorization", `Bearer ${token}`) : test;
    },
  },
  {
    route: "PUT /api/events/:id",
    call: (token?: string) => {
      const test = request(app)
        .put(`/api/events/${eventId}`)
        .send({
          eventCode: "AUTH-CHECK",
          name: "Authorization Check",
          venue: "Test Venue",
          category: "concert",
          dateTime: "2099-06-15T18:30:00.000Z",
          ticketPrice: 100,
          seatsAvailable: 10,
        });
      return token ? test.set("Authorization", `Bearer ${token}`) : test;
    },
  },
  {
    route: "DELETE /api/events/:id",
    call: (token?: string) => {
      const test = request(app).delete(`/api/events/${eventId}`);
      return token ? test.set("Authorization", `Bearer ${token}`) : test;
    },
  },
  {
    route: "POST /api/events/:id/add-seats",
    call: (token?: string) => {
      const test = request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .send({ seats: 1 });
      return token ? test.set("Authorization", `Bearer ${token}`) : test;
    },
  },
];

describe("Admin route authorization", () => {
  it.each(adminRoutes)("$route rejects unauthenticated and non-admin users", async ({ call }) => {
    const unauthenticated = await call();
    expect(unauthenticated.status).toBe(401);

    const normalUser = await call(userToken);
    expect(normalUser.status).toBe(403);
  });
});
