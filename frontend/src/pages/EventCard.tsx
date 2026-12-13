import type { EventSummary } from "../types/event";
import EventBookingControls from "./EventBookingControls";
import { hasEventStarted } from "./event-status";

function EventCard({ event }: { event: EventSummary }) {
  const hasStarted = hasEventStarted(event.dateTime);
  const isSoldOut = event.seatsAvailable < 1;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-900/[0.035] transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/[0.08] sm:p-6">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold capitalize text-indigo-700 ring-1 ring-inset ring-indigo-100">
          {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
        </span>
        {(isSoldOut || hasStarted) && (
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${
              isSoldOut
                ? "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-100"
                : "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200"
            }`}
          >
            {isSoldOut ? "Sold out" : "Started"}
          </span>
        )}
      </div>
      <h2 className="mt-5 text-xl font-extrabold leading-snug tracking-tight text-slate-950">
        {event.name}
      </h2>
      <dl className="mt-4 space-y-3 text-sm text-slate-600">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
            <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 20 20">
              <path
                d="M16.5 8.3c0 4.1-6.5 9.2-6.5 9.2S3.5 12.4 3.5 8.3a6.5 6.5 0 1 1 13 0Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Venue
            </dt>
            <dd className="mt-0.5 break-words font-semibold text-slate-800">
              {event.venue}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
            <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 20 20">
              <rect
                height="13"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
                width="13"
                x="3.5"
                y="4.5"
              />
              <path
                d="M6.5 2.8v3.4m7-3.4v3.4M3.5 8h13"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.5"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Date and time
            </dt>
            <dd className="mt-0.5 break-words font-semibold text-slate-800">
              {new Date(event.dateTime).toLocaleString()}
            </dd>
          </div>
        </div>
      </dl>
      <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Ticket price
          </p>
          <p className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-950">
            ${event.ticketPrice.toFixed(2)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Seats available
          </p>
          <p className="mt-0.5 font-bold text-slate-800">
            {event.seatsAvailable}
          </p>
        </div>
      </div>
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
