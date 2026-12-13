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
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-8 rounded-[1.75rem] bg-gradient-to-r from-[#171936] via-indigo-950 to-violet-950 px-6 py-7 text-white shadow-xl shadow-indigo-950/10 sm:px-9 sm:py-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
          Your Evently
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          My bookings
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100/80 sm:text-base">
          All your plans, tickets, and memorable nights in one place.
        </p>
      </header>
      {state.status === "loading" && (
        <p className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-600 shadow-sm" role="status">
          Loading bookings...
        </p>
      )}
      {state.status === "error" && (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 p-5 font-medium text-rose-800" role="alert">
          Unable to load bookings. Please try again.
        </p>
      )}
      {state.status === "success" && state.bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm" role="status">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24">
              <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v17H7.5A2.5 2.5 0 0 0 5 22.5v-17Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
              <path d="M5 18.5A2.5 2.5 0 0 1 7.5 16H19M9 7h6m-6 4h6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
            </svg>
          </span>
          <p className="mt-4 font-bold text-slate-900">You have no bookings yet.</p>
          <p className="mt-1 text-sm text-slate-500">
            Your next memorable night is waiting to be found.
          </p>
        </div>
      )}
      {state.status === "success" && state.bookings.length > 0 && (
        <section aria-label="Your bookings" className="grid items-stretch gap-5 md:grid-cols-2">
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
