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
          onChange={(event) => handleChange("name", event)}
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
          onChange={(event) => handleChange("venue", event)}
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
          className="mb-1 block text-sm font-medium text-slate-700"
          htmlFor="event-start-date"
        >
          Start date
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2"
          id="event-start-date"
          onChange={(event) => handleChange("startDate", event)}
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
          onChange={(event) => handleChange("endDate", event)}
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
          onChange={(event) => handleChange("minPrice", event)}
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
          onChange={(event) => handleChange("maxPrice", event)}
          type="number"
          value={filters.maxPrice}
        />
      </div>
      <div className="flex items-end">
        <button
          className="w-full rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
