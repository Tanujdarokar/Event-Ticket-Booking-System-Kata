import { useEffect, useState } from "react";
import apiClient from "../api/api-client";
import EventsResults from "./EventsResults";
import type { EventsState } from "./EventsResults";
import type { EventSummary } from "../types/event";

interface EventFilters {
  name: string;
  venue: string;
  category: string;
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
}

const EMPTY_FILTERS: EventFilters = {
  name: "",
  venue: "",
  category: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

function EventsDashboard() {
  const [state, setState] = useState<EventsState>({ status: "loading" });
  const [filters, setFilters] = useState<EventFilters>(EMPTY_FILTERS);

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
        aria-label="Search and filter events"
        className="mb-8 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor="event-name-search"
          >
            Search by name
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            id="event-name-search"
            onChange={(event) => updateFilter("name", event.target.value)}
            value={filters.name}
          />
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor="event-venue-filter"
          >
            Venue
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            id="event-venue-filter"
            onChange={(event) => updateFilter("venue", event.target.value)}
            value={filters.venue}
          />
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor="event-category-filter"
          >
            Category
          </label>
          <select
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            id="event-category-filter"
            onChange={(event) => updateFilter("category", event.target.value)}
            value={filters.category}
          >
            <option value="">All categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor="event-start-date"
          >
            Start date
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            id="event-start-date"
            onChange={(event) => updateFilter("startDate", event.target.value)}
            type="date"
            value={filters.startDate}
          />
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor="event-end-date"
          >
            End date
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            id="event-end-date"
            onChange={(event) => updateFilter("endDate", event.target.value)}
            type="date"
            value={filters.endDate}
          />
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor="event-min-price"
          >
            Minimum price
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            id="event-min-price"
            min="0"
            onChange={(event) => updateFilter("minPrice", event.target.value)}
            type="number"
            value={filters.minPrice}
          />
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-700"
            htmlFor="event-max-price"
          >
            Maximum price
          </label>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            id="event-max-price"
            min="0"
            onChange={(event) => updateFilter("maxPrice", event.target.value)}
            type="number"
            value={filters.maxPrice}
          />
        </div>
        <div className="flex items-end">
          <button
            className="w-full rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            onClick={() => setFilters(EMPTY_FILTERS)}
            type="button"
          >
            Reset filters
          </button>
        </div>
      </section>
      <EventsResults state={state} />
    </main>
  );
}

export default EventsDashboard;
