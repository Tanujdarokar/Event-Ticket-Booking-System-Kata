import { useEffect, useState } from "react";
import apiClient from "../api/api-client";
import EventFilterPanel from "./EventFilterPanel";
import EventsResults from "./EventsResults";
import type { EventsState } from "./EventsResults";
import type { EventSummary } from "../types/event";
import {
  EMPTY_EVENT_FILTERS,
  type EventFilters,
} from "../types/event-filters";

function EventsDashboard() {
  const [state, setState] = useState<EventsState>({ status: "loading" });
  const [filters, setFilters] = useState<EventFilters>(EMPTY_EVENT_FILTERS);

  useEffect(() => {
    let isMounted = true;
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value.trim() !== ""),
    );
    const hasFilters = Object.keys(params).length > 0;

    async function loadEvents() {
      setState({ status: "loading" });
      try {
        const response = hasFilters
          ? await apiClient.get<{ events: EventSummary[] }>("/events/search", {
              params,
            })
          : await apiClient.get<{ events: EventSummary[] }>("/events");
        if (isMounted) {
          setState({ status: "success", events: response.data.events });
        }
      } catch {
        if (isMounted) setState({ status: "error" });
      }
    }

    void loadEvents();
    return () => {
      isMounted = false;
    };
  }, [filters]);

  function updateFilter<K extends keyof EventFilters>(
    key: K,
    value: EventFilters[K],
  ) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-semibold text-slate-900">Events</h1>
      <section
        aria-labelledby="events-hero-title"
        className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12"
      >
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-100">
          Your next great night out
        </p>
        <h2
          className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
          id="events-hero-title"
        >
          Find your next unforgettable event
        </h2>
        <p className="mt-4 max-w-xl text-base text-indigo-100 sm:text-lg">
          Explore concerts, conferences, sports, and theatre.
        </p>
      </section>
      <EventFilterPanel
        filters={filters}
        onChange={updateFilter}
        onReset={() => setFilters(EMPTY_EVENT_FILTERS)}
      />
      <EventsResults state={state} />
    </main>
  );
}

export default EventsDashboard;
