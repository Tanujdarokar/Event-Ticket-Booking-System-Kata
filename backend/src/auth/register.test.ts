import { execFileSync } from "node:child_process";
import path from "node:path";
import request from "supertest";
import app from "../app";

describe("POST /api/auth/register", () => {
  it("returns 201 and stores a hashed password", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "StrongPassword1!",
    });

    expect(response.status).toBe(201);
    expect(response.body).not.toHaveProperty("password");
    expect(response.body.user).toEqual(
      expect.objectContaining({
        name: "Ada Lovelace",
        email: "ada@example.com",
      }),
    );

    const testMongoUri = process.env.TEST_MONGO_URI;
    expect(testMongoUri).toBeDefined();

    const helperPath = path.resolve(
      __dirname,
      "../test/mongo-test-helper.cjs",
    );
    const output = execFileSync(
      process.execPath,
      [
        helperPath,
        testMongoUri as string,
        "find",
        JSON.stringify({ email: "ada@example.com" }),
      ],
      { encoding: "utf8" },
    );
    const storedUser = JSON.parse(output);

    expect(storedUser).not.toBeNull();
    expect(storedUser.password).not.toBe("StrongPassword1!");
    expect(storedUser.password).toEqual(expect.any(String));
    expect(String(storedUser.password).length).toBeGreaterThanOrEqual(60);
  });

  it("rejects a duplicate email", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "StrongPassword1!",
    });

    const response = await request(app).post("/api/auth/register").send({
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "AnotherPassword1!",
    });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/email.*already/i);
  });

  it("rejects missing required fields", async () => {
    const response = await request(app).post("/api/auth/register").send({
      email: "missing-name@example.com",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/required/i);
  });

  it("rejects invalid email and password values", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Ada Lovelace",
      email: "not-an-email",
      password: "123",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/invalid|password|email/i);
  });
});
