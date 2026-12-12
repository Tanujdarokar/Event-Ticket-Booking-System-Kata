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
    <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={handleSubmit}>
      <div>
        <label
          className="mb-1 block text-sm font-medium text-slate-700"
          htmlFor={`additional-seats-${eventId}`}
        >
          Seats to add for {eventName}
        </label>
        <input
          className="w-36 rounded-md border border-slate-300 px-3 py-2"
          id={`additional-seats-${eventId}`}
          min="1"
          onChange={(event) => setSeats(event.target.value)}
          required
          type="number"
          value={seats}
        />
      </div>
      <button
        className="rounded-md border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
        type="submit"
      >
        Add seats for {eventName}
      </button>
    </form>
  );
}

export default EventSeatsForm;
