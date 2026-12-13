import { useState } from "react";
import type { FormEvent } from "react";

export interface EventFormValues {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
}

interface EventFormProps {
  mode: "create" | "edit";
  initialValues?: EventFormValues;
  submitLabel: string;
  onSubmit: (values: EventFormValues) => Promise<void>;
  onCancel?: () => void;
}

const EMPTY_VALUES: EventFormValues = {
  eventCode: "",
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: "",
  seatsAvailable: "",
};

function EventForm({
  mode,
  initialValues = EMPTY_VALUES,
  submitLabel,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [values, setValues] = useState(initialValues);
  const prefix = mode === "edit" ? "Edit " : "";
  const fieldLabel = (label: string) =>
    `${prefix}${mode === "edit" ? label.toLowerCase() : label}`;

  function update<K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(values);
  }

  return (
    <form
      className="relative grid gap-5 overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-xl shadow-slate-900/[0.035] sm:grid-cols-2 sm:p-7"
      onSubmit={handleSubmit}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
      <div className="sm:col-span-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
          Event management
        </p>
        <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-950">
          {mode === "create" ? "Add event" : "Edit event"}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {mode === "create"
            ? "Add the details your guests need to find and book this event."
            : "Update the event details below."}
        </p>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={`${mode}-event-code`}>
          {fieldLabel("Event code")}
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id={`${mode}-event-code`}
          onChange={(event) => update("eventCode", event.target.value)}
          required
          value={values.eventCode}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={`${mode}-event-name`}>
          {fieldLabel("Event name")}
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id={`${mode}-event-name`}
          onChange={(event) => update("name", event.target.value)}
          required
          value={values.name}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={`${mode}-event-venue`}>
          {fieldLabel("Venue")}
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id={`${mode}-event-venue`}
          onChange={(event) => update("venue", event.target.value)}
          required
          value={values.venue}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={`${mode}-event-category`}>
          {fieldLabel("Category")}
        </label>
        <select
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id={`${mode}-event-category`}
          onChange={(event) => update("category", event.target.value)}
          required
          value={values.category}
        >
          <option value="">Select category</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={`${mode}-event-date`}>
          {fieldLabel("Date and time")}
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id={`${mode}-event-date`}
          onChange={(event) => update("dateTime", event.target.value)}
          required
          type="datetime-local"
          value={values.dateTime}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={`${mode}-event-price`}>
          {fieldLabel("Ticket price")}
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id={`${mode}-event-price`}
          min="0"
          onChange={(event) => update("ticketPrice", event.target.value)}
          required
          type="number"
          value={values.ticketPrice}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor={`${mode}-event-seats`}>
          {fieldLabel("Seats available")}
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          id={`${mode}-event-seats`}
          min="1"
          onChange={(event) => update("seatsAvailable", event.target.value)}
          required
          type="number"
          value={values.seatsAvailable}
        />
      </div>
      <div className="flex items-end gap-3">
        <button
          className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/15 transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          type="submit"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            onClick={onCancel}
            type="button"
          >
            Cancel edit
          </button>
        )}
      </div>
    </form>
  );
}

export default EventForm;
