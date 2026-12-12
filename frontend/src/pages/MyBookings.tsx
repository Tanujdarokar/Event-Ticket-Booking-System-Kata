import { useEffect, useState } from "react";
import apiClient from "../api/api-client";

interface UserBooking {
  _id: string;
  tickets: number;
  totalPrice: number;
  status: "confirmed" | "cancelled";
  bookedAt: string;
  event: {
    name: string;
    venue: string;
    dateTime: string;
  };
}

type BookingsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; bookings: UserBooking[] };

function isFutureEvent(dateTime: string): boolean {
  const eventTime = new Date(dateTime).getTime();
  return Number.isFinite(eventTime) && eventTime > Date.now();
}

function MyBookings() {
  const [state, setState] = useState<BookingsState>({ status: "loading" });
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadBookings() {
      try {
        const response = await apiClient.get<{ bookings: UserBooking[] }>(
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
          {state.bookings.map((booking) => {
            const canCancel =
              booking.status === "confirmed" &&
              isFutureEvent(booking.event.dateTime);

            return (
              <article
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                key={booking._id}
              >
                <h2 className="mb-3 text-xl font-semibold text-slate-900">
                  {booking.event.name}
                </h2>
                <dl className="space-y-2 text-sm text-slate-600">
                  <div>
                    <dt className="sr-only">Venue</dt>
                    <dd>{booking.event.venue}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Tickets</dt>
                    <dd>{booking.tickets}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Total</dt>
                    <dd>${booking.totalPrice.toFixed(2)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Status</dt>
                    <dd>{booking.status === "cancelled" ? "Cancelled" : "Confirmed"}</dd>
                  </div>
                </dl>
                {canCancel && (
                  <button
                    className="mt-4 rounded-md bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                    disabled={cancellingId === booking._id}
                    onClick={() => void cancelBooking(booking._id)}
                    type="button"
                  >
                    {cancellingId === booking._id
                      ? "Cancelling..."
                      : `Cancel booking for ${booking.event.name}`}
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}
      {cancelError && (
        <p className="mt-4 text-red-700" role="alert">
          {cancelError}
        </p>
      )}
    </main>
  );
}

export default MyBookings;
