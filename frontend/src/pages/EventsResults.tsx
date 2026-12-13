import EventCard from "./EventCard";
import type { EventSummary } from "../types/event";

export type EventsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; events: EventSummary[] };

function EventsResults({ state }: { state: EventsState }) {
  if (state.status === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading events"
        className="space-y-4"
        role="status"
      >
        <span className="sr-only">Loading events</span>
        <div
          aria-hidden="true"
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[0, 1, 2].map((skeleton) => (
            <div
              className="animate-pulse rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm"
              key={skeleton}
            >
              <div className="mb-4 h-4 w-1/4 rounded bg-slate-200" />
              <div className="mb-5 h-6 w-3/4 rounded bg-slate-200" />
              <div className="mb-3 h-4 w-full rounded bg-slate-100" />
              <div className="h-4 w-2/3 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800" role="alert">
        <p className="font-bold">We couldn’t load the events.</p>
        <p className="mt-1 text-sm">Unable to load events. Please try again.</p>
      </div>
    );
  }

  if (state.events.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center" role="status">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24">
            <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7" />
            <path d="m16 16 4.5 4.5M8 10.8h5.6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
          </svg>
        </span>
        <p className="mt-4 font-bold text-slate-900">No upcoming events found.</p>
        <p className="mt-1 text-sm text-slate-500">Try adjusting your filters to see more.</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
            Pick your next experience
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950">
            Upcoming events
          </h2>
        </div>
        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-500 ring-1 ring-slate-200">
          {state.events.length} {state.events.length === 1 ? "event" : "events"}
        </span>
      </div>
      <section
        aria-label="Upcoming events"
        className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {state.events.map((event) => (
          <EventCard event={event} key={event._id} />
        ))}
      </section>
    </>
  );
}

export default EventsResults;
