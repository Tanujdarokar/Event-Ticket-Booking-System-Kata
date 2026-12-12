import request from "supertest";
import app from "./app";

describe("GET /api/health", () => {
  it("returns a healthy status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
    });
  });

  describe("CORS", () => {
    it("allows requests from the configured frontend origin", async () => {
      const response = await request(app)
        .options("/api/auth/login")
        .set("Origin", "http://localhost:5173")
        .set("Access-Control-Request-Method", "POST");

      expect(response.status).toBe(204);
      expect(response.headers["access-control-allow-origin"]).toBe(
        "http://localhost:5173",
      );
      expect(response.headers["access-control-allow-methods"]).toContain("POST");
    });

    it("does not allow unconfigured origins", async () => {
      const response = await request(app)
        .options("/api/auth/login")
        .set("Origin", "https://example.com")
        .set("Access-Control-Request-Method", "POST");

      expect(response.status).toBe(204);
      expect(response.headers["access-control-allow-origin"]).toBeUndefined();
    });
  });
});
