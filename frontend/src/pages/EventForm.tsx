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
      className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-semibold text-slate-900 sm:col-span-2">
        {mode === "create" ? "Add event" : "Edit event"}
      </h2>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor={`${mode}-event-code`}>
          {fieldLabel("Event code")}
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2"
          id={`${mode}-event-code`}
          onChange={(event) => update("eventCode", event.target.value)}
          required
          value={values.eventCode}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor={`${mode}-event-name`}>
          {fieldLabel("Event name")}
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2"
          id={`${mode}-event-name`}
          onChange={(event) => update("name", event.target.value)}
          required
          value={values.name}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor={`${mode}-event-venue`}>
          {fieldLabel("Venue")}
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2"
          id={`${mode}-event-venue`}
          onChange={(event) => update("venue", event.target.value)}
          required
          value={values.venue}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor={`${mode}-event-category`}>
          {fieldLabel("Category")}
        </label>
        <select
          className="w-full rounded-md border border-slate-300 px-3 py-2"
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
        <label className="mb-1 block text-sm font-medium" htmlFor={`${mode}-event-date`}>
          {fieldLabel("Date and time")}
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2"
          id={`${mode}-event-date`}
          onChange={(event) => update("dateTime", event.target.value)}
          required
          type="datetime-local"
          value={values.dateTime}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor={`${mode}-event-price`}>
          {fieldLabel("Ticket price")}
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2"
          id={`${mode}-event-price`}
          min="0"
          onChange={(event) => update("ticketPrice", event.target.value)}
          required
          type="number"
          value={values.ticketPrice}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor={`${mode}-event-seats`}>
          {fieldLabel("Seats available")}
        </label>
        <input
          className="w-full rounded-md border border-slate-300 px-3 py-2"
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
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
          type="submit"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            className="rounded-md border border-slate-300 px-4 py-2 font-medium text-slate-700"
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
