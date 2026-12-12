import { useState } from "react";
import apiClient from "../api/api-client";
import Toast from "../components/Toast";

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
  const eventTime = new Date(dateTime).getTime();
  const isUnavailable =
    seatsAvailable < 1 ||
    !Number.isFinite(eventTime) ||
    eventTime <= Date.now();

  async function bookTickets() {
    setBookingState({ status: "submitting" });
    try {
      await apiClient.post(`/events/${eventId}/book`, { tickets: quantity });
      setBookingState({ status: "success" });
    } catch (error) {
      setBookingState({
        status: "error",
        message: getBookingErrorMessage(error),
      });
    }
  }

  return (
    <div className="mt-5 space-y-3">
      <div>
        <label
          className="mb-1 block text-sm font-medium text-slate-700"
          htmlFor={`tickets-${eventId}`}
        >
          Tickets for {eventName}
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-100"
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
        className="w-full rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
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
