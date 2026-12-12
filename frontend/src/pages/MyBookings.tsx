import { useEffect, useState } from "react";
import apiClient from "../api/api-client";
import Toast from "../components/Toast";
import BookingCard from "./BookingCard";
import type { BookingSummary } from "../types/booking";

type BookingsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; bookings: BookingSummary[] };

function MyBookings() {
  const [state, setState] = useState<BookingsState>({ status: "loading" });
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelSuccess, setCancelSuccess] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadBookings() {
      try {
        const response = await apiClient.get<{ bookings: BookingSummary[] }>(
          "/bookings/me",
        );
        if (isMounted) {
          setState({ status: "success", bookings: response.data.bookings });
        }
      } catch {
        if (isMounted) setState({ status: "error" });
      }
    }

    void loadBookings();
    return () => {
      isMounted = false;
    };
  }, []);

  async function cancelBooking(bookingId: string) {
    setCancellingId(bookingId);
    setCancelError(null);
    setCancelSuccess(false);
    try {
      await apiClient.post(`/bookings/${bookingId}/cancel`);
      setState((current) => {
        if (current.status !== "success") return current;
        return {
          status: "success",
          bookings: current.bookings.map((booking) =>
            booking._id === bookingId
              ? { ...booking, status: "cancelled" }
              : booking,
          ),
        };
      });
      setCancelSuccess(true);
    } catch {
      setCancelError("Unable to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-semibold text-slate-900">
        My bookings
      </h1>
      {state.status === "loading" && (
        <p className="text-slate-600" role="status">
          Loading bookings...
        </p>
      )}
      {state.status === "error" && (
        <p className="text-red-700" role="alert">
          Unable to load bookings. Please try again.
        </p>
      )}
      {state.status === "success" && state.bookings.length === 0 && (
        <p className="text-slate-600" role="status">
          You have no bookings yet.
        </p>
      )}
      {state.status === "success" && state.bookings.length > 0 && (
        <section aria-label="Your bookings" className="grid gap-5 md:grid-cols-2">
          {state.bookings.map((booking) => (
            <BookingCard
                booking={booking}
                isCancelling={cancellingId === booking._id}
                key={booking._id}
                onCancel={(bookingId) => void cancelBooking(bookingId)}
            />
          ))}
        </section>
      )}
      {cancelSuccess && (
        <Toast
          message="Booking cancelled."
          onDismiss={() => setCancelSuccess(false)}
          tone="success"
        />
      )}
      {cancelError && (
        <Toast
          message={cancelError}
          onDismiss={() => setCancelError(null)}
          tone="error"
        />
      )}
    </main>
  );
}

export default MyBookings;
