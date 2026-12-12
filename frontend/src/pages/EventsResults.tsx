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
              className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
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
      <p className="text-red-700" role="alert">
        Unable to load events. Please try again.
      </p>
    );
  }

  if (state.events.length === 0) {
    return (
      <p className="text-slate-600" role="status">
        No upcoming events found.
      </p>
    );
  }

  return (
    <section
      aria-label="Upcoming events"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {state.events.map((event) => (
        <EventCard event={event} key={event._id} />
      ))}
    </section>
  );
}

export default EventsResults;
