import type { EventSummary } from "../types/event";
import EventBookingControls from "./EventBookingControls";

function EventCard({ event }: { event: EventSummary }) {
  const eventTime = new Date(event.dateTime).getTime();
  const hasStarted = !Number.isFinite(eventTime) || eventTime <= Date.now();
  const isSoldOut = event.seatsAvailable < 1;

  return (
    <article className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      {(isSoldOut || hasStarted) && (
        <span className="absolute right-0 top-4 rounded-l-full bg-slate-900 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white">
          {isSoldOut ? "Sold out" : "Started"}
        </span>
      )}
      <span className="mb-3 inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold capitalize text-indigo-800">
        {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
      </span>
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
      <EventBookingControls
        dateTime={event.dateTime}
        eventId={event._id}
        eventName={event.name}
        seatsAvailable={event.seatsAvailable}
      />
    </article>
  );
}

export default EventCard;
