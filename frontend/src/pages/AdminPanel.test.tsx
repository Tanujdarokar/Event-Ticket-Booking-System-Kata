import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import apiClient from "../api/api-client";
import type { EventSummary } from "../types/event";

function createAdminToken() {
  const payload = btoa(
    JSON.stringify({
      sub: "admin-panel-user",
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `header.${payload}.signature`;
}

function makeEvent(overrides: Partial<EventSummary> = {}): EventSummary {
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

function renderAdminPanel(events: EventSummary[] = [makeEvent()]) {
  localStorage.setItem("token", createAdminToken());
  vi.spyOn(apiClient, "get").mockResolvedValue({
    data: { events },
  } as never);

  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <App />
    </MemoryRouter>,
  );
}

function fillNewEventForm() {
  fireEvent.change(screen.getByLabelText("Event code"), {
    target: { value: "NEW-001" },
  });
  fireEvent.change(screen.getByLabelText("Event name"), {
    target: { value: "New Conference" },
  });
  fireEvent.change(screen.getByLabelText("Venue"), {
    target: { value: "Innovation Hall" },
  });
  fireEvent.change(screen.getByLabelText("Category"), {
    target: { value: "conference" },
  });
  fireEvent.change(screen.getByLabelText("Date and time"), {
    target: { value: "2099-12-01T20:00" },
  });
  fireEvent.change(screen.getByLabelText("Ticket price"), {
    target: { value: "125" },
  });
  fireEvent.change(screen.getByLabelText("Seats available"), {
    target: { value: "45" },
  });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("admin panel", () => {
  it("shows event details and a sold-out badge on the event card", async () => {
    renderAdminPanel([makeEvent({ seatsAvailable: 0 })]);

    expect(await screen.findByText("Sold out")).toBeTruthy();
    expect(screen.getByText("concert")).toBeTruthy();
    expect(screen.getByText("$75.00")).toBeTruthy();
    expect(screen.getByText("Grand Hall")).toBeTruthy();
    expect(screen.getByText("0 seats")).toBeTruthy();
  });

  it("creates an event from the add form", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({
      data: { event: makeEvent({ _id: "new-event", name: "New Conference" }) },
    } as never);
    renderAdminPanel();

    await screen.findByRole("heading", { name: "Admin panel" });
    fillNewEventForm();
    fireEvent.click(screen.getByRole("button", { name: "Create event" }));

    await waitFor(() => {
      expect(post).toHaveBeenCalledWith(
        "/events",
        expect.objectContaining({
          eventCode: "NEW-001",
          name: "New Conference",
          category: "conference",
          ticketPrice: 125,
          seatsAvailable: 45,
        }),
      );
    });
    expect(await screen.findByText("Event created.")).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "New Conference" }),
    ).toBeTruthy();
  });

  it("shows a duplicate event-code API error", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue({
      response: { data: { message: "Event code already exists" } },
    });
    renderAdminPanel();

    await screen.findByRole("heading", { name: "Admin panel" });
    fillNewEventForm();
    fireEvent.click(screen.getByRole("button", { name: "Create event" }));

    expect(await screen.findByText("Event code already exists")).toBeTruthy();
  });

  it("edits an existing event", async () => {
    const put = vi.spyOn(apiClient, "put").mockResolvedValue({
      data: { event: makeEvent({ name: "Updated Concert" }) },
    } as never);
    renderAdminPanel();

    fireEvent.click(
      await screen.findByRole("button", { name: "Edit Evening Concert" }),
    );
    fireEvent.change(screen.getByLabelText("Edit event name"), {
      target: { value: "Updated Concert" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(put).toHaveBeenCalledWith(
        "/events/event-1",
        expect.objectContaining({ name: "Updated Concert" }),
      );
    });
    expect(await screen.findByText("Event updated.")).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Updated Concert" }),
    ).toBeTruthy();
  });

  it("deletes an event", async () => {
    const remove = vi.spyOn(apiClient, "delete").mockResolvedValue({
      data: {},
    } as never);
    renderAdminPanel();

    fireEvent.click(
      await screen.findByRole("button", { name: "Delete Evening Concert" }),
    );

    await waitFor(() => {
      expect(remove).toHaveBeenCalledWith("/events/event-1");
    });
    expect(
      await screen.findByText("Event deleted."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { name: "Evening Concert" }),
    ).toBeNull();
  });

  it("adds seats to an event", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({
      data: {},
    } as never);
    renderAdminPanel();

    fireEvent.change(
      await screen.findByLabelText("Seats to add for Evening Concert"),
      { target: { value: "12" } },
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Add seats for Evening Concert" }),
    );

    await waitFor(() => {
      expect(post).toHaveBeenCalledWith("/events/event-1/add-seats", {
        seats: 12,
      });
    });
    expect(await screen.findByText("Seats added.")).toBeTruthy();
    expect(screen.getByText(/132 seats/)).toBeTruthy();
  });
});
