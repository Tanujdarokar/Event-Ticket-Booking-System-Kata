import type { EventSummary } from "../types/event";
import EventBookingControls from "./EventBookingControls";

function EventCard({ event }: { event: EventSummary }) {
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
