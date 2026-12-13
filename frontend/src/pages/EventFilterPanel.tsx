import type { ChangeEvent } from "react";
import type { EventFilters } from "../types/event-filters";

interface EventFilterPanelProps {
  filters: EventFilters;
  onChange: (key: keyof EventFilters, value: string) => void;
  onReset: () => void;
}

function EventFilterPanel({
  filters,
  onChange,
  onReset,
}: EventFilterPanelProps) {
  function handleChange(
    key: keyof EventFilters,
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    onChange(key, event.target.value);
  }

  return (
    <section
      aria-label="Search and filter events"
      className="mb-8 grid gap-4 rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-xl shadow-slate-900/[0.035] sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
    >
      <div className="sm:col-span-2 lg:col-span-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
          Start exploring
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">
          Find the right event
        </h2>
      </div>
      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor="event-name-search"
        >
          Search by name
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id="event-name-search"
          onChange={(event) => handleChange("name", event)}
          value={filters.name}
        />
      </div>
      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor="event-venue-filter"
        >
          Venue
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id="event-venue-filter"
          onChange={(event) => handleChange("venue", event)}
          value={filters.venue}
        />
      </div>
      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor="event-category-filter"
        >
          Category
        </label>
        <select
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id="event-category-filter"
          onChange={(event) => handleChange("category", event)}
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
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor="event-start-date"
        >
          Start date
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id="event-start-date"
          onChange={(event) => handleChange("startDate", event)}
          type="date"
          value={filters.startDate}
        />
      </div>
      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor="event-end-date"
        >
          End date
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id="event-end-date"
          onChange={(event) => handleChange("endDate", event)}
          type="date"
          value={filters.endDate}
        />
      </div>
      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor="event-min-price"
        >
          Minimum price
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id="event-min-price"
          min="0"
          onChange={(event) => handleChange("minPrice", event)}
          type="number"
          value={filters.minPrice}
        />
      </div>
      <div>
        <label
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor="event-max-price"
        >
          Maximum price
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id="event-max-price"
          min="0"
          onChange={(event) => handleChange("maxPrice", event)}
          type="number"
          value={filters.maxPrice}
        />
      </div>
      <div className="flex items-end">
        <button
          className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          onClick={onReset}
          type="button"
        >
          Reset filters
        </button>
      </div>
    </section>
  );
}

export default EventFilterPanel;
