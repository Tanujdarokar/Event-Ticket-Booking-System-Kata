import { describe, expect, it } from "vitest";
import apiClient from "./api-client";

describe("API client", () => {
  it("attaches the stored JWT as a bearer token", async () => {
    localStorage.setItem("token", "test-jwt-token");

    let authorizationHeader: string | undefined;
    await apiClient.get("/health", {
      adapter: async (config) => {
        const header = config.headers.get("Authorization");
        authorizationHeader = header == null ? undefined : String(header);
        return {
          data: {},
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      },
    });

    expect(authorizationHeader).toBe("Bearer test-jwt-token");
  });
});
