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
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="mb-5 text-3xl font-extrabold tracking-tight text-slate-950">
        Events
      </h1>
      <section
        aria-labelledby="events-hero-title"
        className="relative mb-8 grid overflow-hidden rounded-[2rem] bg-[#171936] px-6 py-8 text-white shadow-2xl shadow-indigo-950/10 sm:px-10 sm:py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-8 lg:px-14 lg:py-12"
      >
        <div className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative z-10 py-2">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-indigo-100">
            <span className="size-1.5 rounded-full bg-fuchsia-300" />
            Your next great night out
          </p>
          <h2
            className="max-w-2xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            id="events-hero-title"
          >
            Find your next{" "}
            <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              unforgettable
            </span>{" "}
            event
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-indigo-100/85 sm:text-lg">
            Explore concerts, conferences, sports, and theatre.
          </p>
          <div className="mt-7 flex flex-wrap gap-2 text-xs font-semibold text-white/80">
            {["Live music", "Big moments", "Your kind of night"].map((item) => (
              <span
                className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5"
                key={item}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="relative mt-8 min-h-52 overflow-hidden rounded-[1.6rem] border border-white/15 bg-gradient-to-br from-violet-500 via-indigo-600 to-fuchsia-700 p-5 shadow-2xl shadow-black/20 sm:min-h-64 lg:mt-0"
        >
          <div className="absolute -right-10 -top-16 size-56 rounded-full border border-white/20" />
          <div className="absolute -right-1 -top-7 size-40 rounded-full border border-white/20" />
          <div className="absolute -bottom-28 -left-12 size-64 rounded-full bg-fuchsia-400/30 blur-3xl" />
          <div className="relative flex h-full min-h-52 flex-col justify-between sm:min-h-64">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                The best nights
              </span>
              <span className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10">
                <svg className="size-4" fill="none" viewBox="0 0 20 20">
                  <path
                    d="m5 10 3.2 3.2L15.5 6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
              </span>
            </div>
            <div className="relative max-w-xs">
              <p className="text-sm font-medium text-white/75">
                Make room for
              </p>
              <p className="mt-1 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                moments that
                <br />
                stay with you.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-white/75">
              <span className="h-px w-8 bg-white/50" />
              Find your next favourite
            </div>
          </div>
        </div>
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
