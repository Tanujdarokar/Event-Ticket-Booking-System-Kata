import { useState } from "react";
import apiClient from "../api/api-client";
import { getApiErrorMessage } from "../api/get-api-error-message";
import Toast from "../components/Toast";
import { hasEventStarted } from "./event-status";

type BookingState =
  | { status: "idle" | "submitting" }
  | { status: "success" }
  | { status: "error"; message: string };

interface EventBookingControlsProps {
  eventId: string;
  eventName: string;
  dateTime: string;
  seatsAvailable: number;
}

function EventBookingControls({
  eventId,
  eventName,
  dateTime,
  seatsAvailable,
}: EventBookingControlsProps) {
  const [quantity, setQuantity] = useState(1);
  const [bookingState, setBookingState] = useState<BookingState>({
    status: "idle",
  });
  const isUnavailable = seatsAvailable < 1 || hasEventStarted(dateTime);

  async function bookTickets() {
    setBookingState({ status: "submitting" });
    try {
      await apiClient.post(`/events/${eventId}/book`, { tickets: quantity });
      setBookingState({ status: "success" });
    } catch (error) {
      setBookingState({
        status: "error",
        message: getApiErrorMessage(
          error,
          "Unable to book tickets. Please try again.",
        ),
      });
    }
  }

  return (
    <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor={`tickets-${eventId}`}
        >
          Tickets for {eventName}
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          disabled={isUnavailable}
          id={`tickets-${eventId}`}
          max={seatsAvailable}
          min={1}
          onChange={(change) => {
            const requested = Number(change.target.value);
            setQuantity(
              Math.min(
                seatsAvailable,
                Math.max(1, Number.isFinite(requested) ? requested : 1),
              ),
            );
          }}
          type="number"
          value={quantity}
        />
      </div>
      <button
        className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/15 transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:text-slate-500 disabled:shadow-none disabled:hover:translate-y-0"
        disabled={isUnavailable || bookingState.status === "submitting"}
        onClick={bookTickets}
        type="button"
      >
        {bookingState.status === "submitting"
          ? "Booking..."
          : `Book tickets for ${eventName}`}
      </button>
      {(bookingState.status === "success" ||
        bookingState.status === "error") && (
        <Toast
          message={
            bookingState.status === "success"
              ? "Booking confirmed."
              : bookingState.message
          }
          onDismiss={() => setBookingState({ status: "idle" })}
          tone={bookingState.status === "success" ? "success" : "error"}
        />
      )}
    </div>
  );
}

export default EventBookingControls;
