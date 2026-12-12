import type { BookingSummary } from "../types/booking";

interface BookingCardProps {
  booking: BookingSummary;
  isCancelling: boolean;
  onCancel: (bookingId: string) => void;
}

function isFutureEvent(dateTime: string): boolean {
  const eventTime = new Date(dateTime).getTime();
  return Number.isFinite(eventTime) && eventTime > Date.now();
}

function BookingCard({
  booking,
  isCancelling,
  onCancel,
}: BookingCardProps) {
  const eventName = booking.event?.name ?? "Unavailable event";
  const eventVenue = booking.event?.venue ?? "—";
  const canCancel =
    booking.status === "confirmed" &&
    Boolean(booking.event && isFutureEvent(booking.event.dateTime));

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-xl font-semibold text-slate-900">
        {eventName}
      </h2>
      <dl className="space-y-2 text-sm text-slate-600">
        <div>
          <dt className="sr-only">Venue</dt>
          <dd>{eventVenue}</dd>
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
          disabled={isCancelling}
          onClick={() => onCancel(booking._id)}
          type="button"
        >
          {isCancelling
            ? "Cancelling..."
            : `Cancel booking for ${booking.event.name}`}
        </button>
      )}
    </article>
  );
}

export default BookingCard;
