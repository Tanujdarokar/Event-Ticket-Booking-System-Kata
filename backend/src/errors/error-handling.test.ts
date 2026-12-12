import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";
import { Response } from "express";
import { errorHandler } from "../middleware/error.middleware";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "./app-error";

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

  it("rejects a well-formed JWT with a malformed payload", async () => {
    const malformedToken = jwt.sign(
      { role: "unknown" },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" },
    );

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${malformedToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      statusCode: 401,
      message: "Malformed authentication token",
    });
  });

  it("returns one JSON shape for unexpected errors", () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const response = { status } as unknown as Response;

    errorHandler(
      new Error("Unexpected failure"),
      {} as never,
      response,
      jest.fn(),
    );

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      statusCode: 500,
      message: "Unexpected failure",
    });
  });

  it("provides the expected status codes for custom domain errors", () => {
    expect(new ValidationError("Bad input").statusCode).toBe(400);
    expect(new UnauthorizedError().statusCode).toBe(401);
    expect(new ForbiddenError().statusCode).toBe(403);
    expect(new NotFoundError("Missing").statusCode).toBe(404);
    expect(new ConflictError("Exists").statusCode).toBe(409);
  });
});
