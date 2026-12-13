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
    <article className="relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-900/[0.035] sm:p-6">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600">
            Booking
          </p>
          <h2 className="mt-2 break-words text-xl font-extrabold leading-snug tracking-tight text-slate-950">
            {eventName}
          </h2>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
            booking.status === "cancelled"
              ? "bg-slate-100 text-slate-600"
              : "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100"
          }`}
        >
          {booking.status === "cancelled" ? "Cancelled" : "Confirmed"}
        </span>
      </div>
      <p className="mt-3 text-sm font-medium text-slate-500">{eventVenue}</p>
      <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
        <div>
          <dt className="text-xs font-semibold text-slate-500">Tickets</dt>
          <dd className="mt-1 font-bold text-slate-900">{booking.tickets}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-slate-500">Total</dt>
          <dd className="mt-1 font-extrabold text-slate-900">
            ${booking.totalPrice.toFixed(2)}
          </dd>
        </div>
      </dl>
      {canCancel && (
        <button
          className="mt-5 w-full rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-500"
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
