import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EventCard from "./EventCard";
import apiClient from "../api/api-client";
import type { EventSummary } from "../types/event";

function makeEvent(overrides: Partial<EventSummary> = {}): EventSummary {
  return {
    _id: "event-1",
    eventCode: "CONCERT-001",
    name: "Evening Concert",
    venue: "Grand Hall",
    category: "concert",
    dateTime: "2099-07-12T19:00:00.000Z",
    ticketPrice: 75,
    seatsAvailable: 10,
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("event booking card", () => {
  it("disables booking for sold-out and already-started events", () => {
    render(
      <>
        <EventCard event={makeEvent({ _id: "sold-out", seatsAvailable: 0 })} />
        <EventCard
          event={makeEvent({
            _id: "started",
            name: "Earlier Event",
            dateTime: "2020-01-01T10:00:00.000Z",
          })}
        />
      </>,
    );

    expect(
      screen.getByRole("button", { name: "Book tickets for Evening Concert" })
        .hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Book tickets for Earlier Event" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });

  it("shows a category badge and availability ribbons", () => {
    render(
      <>
        <EventCard
          event={makeEvent({ _id: "sold-out", seatsAvailable: 0 })}
        />
        <EventCard
          event={makeEvent({
            _id: "started",
            name: "Earlier Event",
            dateTime: "2020-01-01T10:00:00.000Z",
          })}
        />
      </>,
    );

    const categoryBadges = screen.getAllByText("Concert");
    expect(categoryBadges[0].className).toContain("rounded-full");
    expect(screen.getByText("Sold out")).toBeTruthy();
    expect(screen.getByText("Started")).toBeTruthy();
  });

  it("limits the quantity to available seats and sends the selected count", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({
      data: { booking: { tickets: 3 } },
    } as never);
    render(<EventCard event={makeEvent({ seatsAvailable: 5 })} />);

    const quantity = screen.getByLabelText(
      "Tickets for Evening Concert",
    ) as HTMLInputElement;
    expect(quantity.min).toBe("1");
    expect(quantity.max).toBe("5");

    fireEvent.change(quantity, { target: { value: "8" } });
    expect(quantity.value).toBe("5");

    fireEvent.change(quantity, { target: { value: "3" } });
    fireEvent.click(
      screen.getByRole("button", { name: "Book tickets for Evening Concert" }),
    );

    await waitFor(() => {
      expect(post).toHaveBeenCalledWith("/events/event-1/book", {
        tickets: 3,
      });
    });
    const toastMessage = await screen.findByText("Booking confirmed.");
    expect(toastMessage.parentElement?.getAttribute("role")).toBe("status");
    expect(toastMessage.parentElement?.getAttribute("aria-live")).toBe("polite");
  });

  it("keeps the ticket quantity at or above one", () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 5 })} />);

    const quantity = screen.getByLabelText(
      "Tickets for Evening Concert",
    ) as HTMLInputElement;
    fireEvent.change(quantity, { target: { value: "0" } });

    expect(quantity.value).toBe("1");
  });

  it("shows a clear error when booking fails", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue({
      response: { data: { message: "Not enough seats available" } },
    });
    render(<EventCard event={makeEvent()} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Book tickets for Evening Concert" }),
    );

    expect(
      await screen.findByText("Not enough seats available"),
    ).toBeTruthy();
  });
});
