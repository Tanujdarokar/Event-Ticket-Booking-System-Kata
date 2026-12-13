import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import apiClient from "../api/api-client";

function createAdminToken() {
  const payload = btoa(
    JSON.stringify({
      sub: "navigation-admin",
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `header.${payload}.signature`;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("app navigation", () => {
  it("renders branded navigation with user and admin links", async () => {
    localStorage.setItem("token", createAdminToken());
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: [] },
    } as never);

    render(
      <MemoryRouter initialEntries={["/events"]}>
        <App />
      </MemoryRouter>,
    );

    const nav = await screen.findByRole("navigation", {
      name: "Main navigation",
    });
    expect(within(nav).getByRole("link", { name: /Evently/ })).toBeTruthy();
    expect(within(nav).getByRole("link", { name: "Events" }).getAttribute("href"))
      .toBe("/events");
    expect(
      within(nav).getByRole("link", { name: "My bookings" }).getAttribute("href"),
    ).toBe("/bookings");
    expect(
      within(nav).getByRole("link", { name: "Admin panel" }).getAttribute("href"),
    ).toBe("/admin");
  });
});
