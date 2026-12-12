import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

describe("centralized error handling", () => {
  it("uses one JSON shape for unknown routes", async () => {
    const response = await request(app).get("/api/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      statusCode: 404,
      message: "Route not found",
    });
  });

  it("uses one JSON shape for malformed JWTs", async () => {
    const response = await request(app)
      .get("/api/events")
      .set("Authorization", "Bearer not-a-jwt");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      statusCode: 401,
      message: "Invalid or expired authentication token",
    });
  });

  it("uses one JSON shape for missing JWTs", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      statusCode: 401,
      message: "Authentication required",
    });
  });

  it("uses one JSON shape for expired JWTs", async () => {
    const expiredToken = jwt.sign(
      { sub: "expired-user", role: "user" },
      process.env.JWT_SECRET as string,
      { expiresIn: -1 },
    );

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      statusCode: 401,
      message: "Invalid or expired authentication token",
    });
  });
});
