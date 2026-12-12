import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const credentials = {
  email: "login@example.com",
  password: "StrongPassword1!",
};

async function registerUser() {
  const response = await request(app).post("/api/auth/register").send({
    name: "Login Test User",
    ...credentials,
  });

  expect(response.status).toBe(201);
  return response.body.user;
}

describe("POST /api/auth/login", () => {
  it("returns a JWT and the user without a password", async () => {
    const registeredUser = await registerUser();

    const response = await request(app)
      .post("/api/auth/login")
      .send(credentials);

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(jwt.verify(response.body.token, process.env.JWT_SECRET as string)).toMatchObject({
      sub: registeredUser.id,
      role: "user",
    });
    expect(response.body.user).toEqual({
      id: registeredUser.id,
      name: "Login Test User",
      email: credentials.email,
      role: "user",
    });
    expect(response.body).not.toHaveProperty("password");
    expect(response.body.user).not.toHaveProperty("password");
  });

  it("rejects an incorrect password with 401", async () => {
    await registerUser();

    const response = await request(app)
      .post("/api/auth/login")
      .send({ ...credentials, password: "WrongPassword1!" });

    expect(response.status).toBe(401);
  });

  it("uses the same 401 message for an unknown email and a wrong password", async () => {
    await registerUser();

    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ ...credentials, password: "WrongPassword1!" });
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: "unknown@example.com", password: credentials.password });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body.message).toBe(wrongPassword.body.message);
  });

  it.each([
    ["both credentials", {}],
    ["the email", { password: credentials.password }],
    ["the password", { email: credentials.email }],
  ])("rejects a request missing %s with 400", async (_missing, body) => {
    const response = await request(app).post("/api/auth/login").send(body);

    expect(response.status).toBe(400);
  });

  it("rejects an object-valued email with 400", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: { $ne: null }, password: "x" });

    expect(response.status).toBe(400);
  });
});
