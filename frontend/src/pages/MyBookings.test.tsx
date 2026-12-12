import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import apiClient from "../api/api-client";

interface BookingItem {
  _id: string;
  tickets: number;
  totalPrice: number;
  status: "confirmed" | "cancelled";
  bookedAt: string;
  event: {
    _id: string;
    name: string;
    venue: string;
    dateTime: string;
  };
}

function createUserToken() {
  const payload = btoa(
    JSON.stringify({
      sub: "my-bookings-user",
      role: "user",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `header.${payload}.signature`;
}

function makeBooking(overrides: Partial<BookingItem> = {}): BookingItem {
  return {
    _id: "booking-1",
    tickets: 2,
    totalPrice: 150,
    status: "confirmed",
    bookedAt: "2098-01-01T10:00:00.000Z",
    event: {
      _id: "event-1",
      name: "Evening Concert",
      venue: "Grand Hall",
      dateTime: "2099-07-12T19:00:00.000Z",
    },
    ...overrides,
  };
}

function renderMyBookings() {
  localStorage.setItem("token", createUserToken());
  return render(
    <MemoryRouter initialEntries={["/bookings"]}>
      <App />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("my bookings page", () => {
  it("lists bookings and only offers cancellation for confirmed future events", async () => {
    const bookings = [
      makeBooking(),
      makeBooking({
        _id: "booking-cancelled",
        status: "cancelled",
        event: {
          _id: "event-2",
          name: "Past cancellation",
          venue: "Old Hall",
          dateTime: "2099-08-12T19:00:00.000Z",
        },
      }),
      makeBooking({
        _id: "booking-past",
        event: {
          _id: "event-3",
          name: "Earlier Event",
          venue: "City Theatre",
          dateTime: "2020-01-01T10:00:00.000Z",
        },
      }),
    ];
    const get = vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { bookings },
    } as never);
    renderMyBookings();

    expect(await screen.findByRole("heading", { name: "My bookings" })).toBeTruthy();
    expect(screen.getByText("Evening Concert")).toBeTruthy();
    expect(screen.getByText("Grand Hall")).toBeTruthy();
    expect(get).toHaveBeenCalledWith("/bookings/me");
    expect(
      screen.getByRole("button", {
        name: "Cancel booking for Evening Concert",
      }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", {
        name: "Cancel booking for Past cancellation",
      }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", {
        name: "Cancel booking for Earlier Event",
      }),
    ).toBeNull();
  });

  it("cancels a booking and updates its status in the UI", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { bookings: [makeBooking()] },
    } as never);
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({
      data: { booking: { status: "cancelled" } },
    } as never);
    renderMyBookings();

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Cancel booking for Evening Concert",
      }),
    );

    await waitFor(() => {
      expect(post).toHaveBeenCalledWith("/bookings/booking-1/cancel");
    });
    expect(await screen.findByText("Cancelled")).toBeTruthy();
    const toastMessage = await screen.findByText("Booking cancelled.");
    expect(toastMessage.parentElement?.getAttribute("role")).toBe("status");
    expect(toastMessage.parentElement?.getAttribute("aria-live")).toBe("polite");
    expect(
      screen.queryByRole("button", {
        name: "Cancel booking for Evening Concert",
      }),
    ).toBeNull();
  });
});
