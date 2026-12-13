import { useState } from "react";
import type { FormEvent } from "react";

interface EventSeatsFormProps {
  eventId: string;
  eventName: string;
  onSubmit: (eventId: string, seats: number) => Promise<void>;
}

function EventSeatsForm({
  eventId,
  eventName,
  onSubmit,
}: EventSeatsFormProps) {
  const [seats, setSeats] = useState("1");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const additionalSeats = Number(seats);
    if (!Number.isInteger(additionalSeats) || additionalSeats < 1) return;
    await onSubmit(eventId, additionalSeats);
  }

  return (
    <form
      className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 sm:flex-row sm:items-end"
      onSubmit={handleSubmit}
    >
      <div className="min-w-0 flex-1">
        <label
          className="mb-1.5 block text-sm font-semibold text-slate-700"
          htmlFor={`additional-seats-${eventId}`}
        >
          Seats to add for {eventName}
        </label>
        <input
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 sm:max-w-36"
          id={`additional-seats-${eventId}`}
          min="1"
          onChange={(event) => setSeats(event.target.value)}
          required
          type="number"
          value={seats}
        />
      </div>
      <button
        className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:w-auto"
        type="submit"
      >
        Add seats for {eventName}
      </button>
    </form>
  );
}

export default EventSeatsForm;
