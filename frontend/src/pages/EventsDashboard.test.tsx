import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import apiClient from "../api/api-client";

interface EventItem {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

function createUserToken() {
  const payload = btoa(
    JSON.stringify({
      sub: "events-dashboard-user",
      role: "user",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `header.${payload}.signature`;
}

function renderDashboard() {
  localStorage.setItem("token", createUserToken());
  return render(
    <MemoryRouter initialEntries={["/events"]}>
      <App />
    </MemoryRouter>,
  );
}

function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    _id: "event-1",
    eventCode: "CONCERT-001",
    name: "Evening Concert",
    venue: "Grand Hall",
    category: "concert",
    dateTime: "2099-07-12T19:00:00.000Z",
    ticketPrice: 75,
    seatsAvailable: 120,
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("events dashboard", () => {
  it("shows the event discovery hero", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: [] },
    } as never);

    renderDashboard();

    expect(
      await screen.findByRole("heading", {
        name: "Find your next unforgettable event",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText("Explore concerts, conferences, sports, and theatre."),
    ).toBeTruthy();
  });

  it("shows a loading state while events are being fetched", async () => {
    let finishRequest: (() => void) | undefined;
    const pendingRequest = new Promise((resolve) => {
      finishRequest = () => resolve({ data: { events: [] } });
    });
    vi.spyOn(apiClient, "get").mockImplementation(
      () => pendingRequest as never,
    );

    renderDashboard();

    const loadingStatus = screen.getByRole("status", {
      name: "Loading events",
    });
    expect(loadingStatus.getAttribute("aria-busy")).toBe("true");
    expect(
      loadingStatus.querySelector('[aria-hidden="true"]'),
    ).not.toBeNull();
    finishRequest?.();
    await waitFor(() => {
      expect(screen.getByText("No upcoming events found.")).toBeTruthy();
    });
  });

  it("renders a card for each event", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: {
        events: [
          makeEvent(),
          makeEvent({
            _id: "event-2",
            eventCode: "PLAY-002",
            name: "Opening Night",
            venue: "City Theatre",
            category: "theatre",
          }),
        ],
      },
    } as never);

    renderDashboard();

    expect(await screen.findByRole("heading", { name: "Evening Concert" })).toBeTruthy();
    expect(screen.getByText("Grand Hall")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Opening Night" })).toBeTruthy();
    expect(screen.getByText("City Theatre")).toBeTruthy();
  });

  it("shows an empty state when there are no events", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: [] },
    } as never);

    renderDashboard();

    expect(await screen.findByText("No upcoming events found.")).toBeTruthy();
  });

  it("shows an error state when loading events fails", async () => {
    vi.spyOn(apiClient, "get").mockRejectedValue(new Error("Network unavailable"));

    renderDashboard();

    expect(
      await screen.findByText("Unable to load events. Please try again."),
    ).toBeTruthy();
  });
});
