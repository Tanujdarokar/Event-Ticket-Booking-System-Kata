import { useState } from "react";
import apiClient from "../api/api-client";
import type { EventSummary } from "../types/event";

type BookingState =
  | { status: "idle" | "submitting" }
  | { status: "success" }
  | { status: "error"; message: string };

function getBookingErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response;
    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data;
      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message;
      }
    }
  }

  return "Unable to book tickets. Please try again.";
}

function EventCard({ event }: { event: EventSummary }) {
  const [quantity, setQuantity] = useState(1);
  const [bookingState, setBookingState] = useState<BookingState>({
    status: "idle",
  });
  const eventTime = new Date(event.dateTime).getTime();
  const isUnavailable =
    event.seatsAvailable < 1 ||
    !Number.isFinite(eventTime) ||
    eventTime <= Date.now();

  async function bookTickets() {
    setBookingState({ status: "submitting" });
    try {
      await apiClient.post(`/events/${event._id}/book`, { tickets: quantity });
      setBookingState({ status: "success" });
    } catch (error) {
      setBookingState({
        status: "error",
        message: getBookingErrorMessage(error),
      });
    }
  }

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="mb-2 text-sm font-medium capitalize text-indigo-700">
        {event.category}
      </p>
      <h2 className="mb-3 text-xl font-semibold text-slate-900">
        {event.name}
      </h2>
      <dl className="space-y-2 text-sm text-slate-600">
        <div>
          <dt className="sr-only">Venue</dt>
          <dd>{event.venue}</dd>
        </div>
        <div>
          <dt className="sr-only">Date and time</dt>
          <dd>{new Date(event.dateTime).toLocaleString()}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Ticket price</dt>
          <dd>${event.ticketPrice.toFixed(2)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Seats available</dt>
          <dd>{event.seatsAvailable}</dd>
        </div>
      </dl>
      <div className="mt-5 space-y-3">
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor={`tickets-${event._id}`}
          >
            Tickets for {event.name}
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-100"
            disabled={isUnavailable}
            id={`tickets-${event._id}`}
            max={event.seatsAvailable}
            min={1}
            onChange={(change) => {
              const requested = Number(change.target.value);
              setQuantity(
                Math.min(
                  event.seatsAvailable,
                  Math.max(1, Number.isFinite(requested) ? requested : 1),
                ),
              );
            }}
            type="number"
            value={quantity}
          />
        </div>
        <button
          className="w-full rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={isUnavailable || bookingState.status === "submitting"}
          onClick={bookTickets}
          type="button"
        >
          {bookingState.status === "submitting"
            ? "Booking..."
            : `Book tickets for ${event.name}`}
        </button>
        {bookingState.status === "success" && (
          <p className="text-sm text-green-700" role="status">
            Booking confirmed.
          </p>
        )}
        {bookingState.status === "error" && (
          <p className="text-sm text-red-700" role="alert">
            {bookingState.message}
          </p>
        )}
      </div>
    </article>
  );
}

export default EventCard;
