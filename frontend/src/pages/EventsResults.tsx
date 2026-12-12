import EventCard from "./EventCard";
import type { EventSummary } from "../types/event";

export type EventsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; events: EventSummary[] };

function EventsResults({ state }: { state: EventsState }) {
  if (state.status === "loading") {
    return (
      <p className="text-slate-600" role="status">
        Loading events...
      </p>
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
