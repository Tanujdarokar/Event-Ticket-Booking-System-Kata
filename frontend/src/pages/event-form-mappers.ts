import type { EventSummary } from "../types/event";
import type { EventFormValues } from "./EventForm";

export function toEventFormValues(event: EventSummary): EventFormValues {
  const date = new Date(event.dateTime);
  const localDateTime = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  )
    .toISOString()
    .slice(0, 16);

  return {
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: localDateTime,
    ticketPrice: String(event.ticketPrice),
    seatsAvailable: String(event.seatsAvailable),
  };
}

export function toEventPayload(values: EventFormValues) {
  return {
    eventCode: values.eventCode.trim(),
    name: values.name.trim(),
    venue: values.venue.trim(),
    category: values.category,
    dateTime: values.dateTime,
    ticketPrice: Number(values.ticketPrice),
    seatsAvailable: Number(values.seatsAvailable),
  };
}
