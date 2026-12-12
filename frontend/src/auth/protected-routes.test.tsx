import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import App from "../App";
import apiClient from "../api/api-client";

function createToken(role: "user" | "admin") {
  const payload = btoa(
    JSON.stringify({
      sub: `${role}-test-id`,
      role,
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `header.${payload}.signature`;
}

function CurrentPath() {
  const { pathname } = useLocation();
  return <output data-testid="current-path">{pathname}</output>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <CurrentPath />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("protected routes", () => {
  it("redirects unauthenticated users to login", async () => {
    renderAt("/events");

    await waitFor(() => {
      expect(screen.getByTestId("current-path").textContent).toBe("/login");
    });
    expect(
      screen.getByRole("heading", { name: "Sign in" }),
    ).toBeTruthy();
  });

  it("redirects regular users away from admin-only routes", async () => {
    localStorage.setItem("token", createToken("user"));
    renderAt("/admin");

    await waitFor(() => {
      expect(screen.getByTestId("current-path").textContent).toBe("/events");
    });
    expect(
      screen.queryByRole("heading", { name: "Admin dashboard" }),
    ).toBeNull();
  });

  it("allows admins to access admin-only routes", async () => {
    localStorage.setItem("token", createToken("admin"));
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: [] },
    } as never);
    renderAt("/admin");

    expect(
      await screen.findByRole("heading", { name: "Admin panel" }),
    ).toBeTruthy();
    expect(screen.getByTestId("current-path").textContent).toBe("/admin");
  });
});
