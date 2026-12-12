import { useEffect, useState } from "react";
import apiClient from "../api/api-client";
import type { EventSummary } from "../types/event";
import EventForm from "./EventForm";
import type { EventFormValues } from "./EventForm";
import EventSeatsForm from "./EventSeatsForm";

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response;
    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data;
      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message;
      }
    }
  }
  return "The request could not be completed. Please try again.";
}

function toFormValues(event: EventSummary): EventFormValues {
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

function toEventPayload(values: EventFormValues) {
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

function AdminPanel() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [editingEvent, setEditingEvent] = useState<EventSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      try {
        const response = await apiClient.get<{ events: EventSummary[] }>(
          "/events",
        );
        if (isMounted) setEvents(response.data.events);
      } catch {
        if (isMounted) setError("Unable to load events.");
      }
    }

    void loadEvents();
    return () => {
      isMounted = false;
    };
  }, []);

  async function createEvent(values: EventFormValues) {
    setError(null);
    setFeedback(null);
    try {
      const response = await apiClient.post<{ event: EventSummary }>(
        "/events",
        toEventPayload(values),
      );
      setEvents((current) => [response.data.event, ...current]);
      setFeedback("Event created.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function updateEvent(values: EventFormValues) {
    if (!editingEvent) return;
    setError(null);
    setFeedback(null);
    try {
      const response = await apiClient.put<{ event?: EventSummary }>(
        `/events/${editingEvent._id}`,
        toEventPayload(values),
      );
      const updatedEvent = response.data.event ?? {
        ...editingEvent,
        ...toEventPayload(values),
      };
      setEvents((current) =>
        current.map((event) =>
          event._id === editingEvent._id ? updatedEvent : event,
        ),
      );
      setEditingEvent(null);
      setFeedback("Event updated.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function deleteEvent(eventId: string) {
    setError(null);
    setFeedback(null);
    try {
      await apiClient.delete(`/events/${eventId}`);
      setEvents((current) => current.filter((event) => event._id !== eventId));
      setFeedback("Event deleted.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function addSeats(eventId: string, seats: number) {
    setError(null);
    setFeedback(null);
    try {
      await apiClient.post(`/events/${eventId}/add-seats`, { seats });
      setEvents((current) =>
        current.map((event) =>
          event._id === eventId
            ? { ...event, seatsAvailable: event.seatsAvailable + seats }
            : event,
        ),
      );
      setFeedback("Seats added.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-slate-900">Admin panel</h1>
      {error && (
        <p className="text-red-700" role="alert">
          {error}
        </p>
      )}
      {feedback && (
        <p className="text-green-700" role="status">
          {feedback}
        </p>
      )}
      <EventForm
        key="create-event"
        mode="create"
        onSubmit={createEvent}
        submitLabel="Create event"
      />
      {editingEvent && (
        <EventForm
          key={`edit-${editingEvent._id}`}
          initialValues={toFormValues(editingEvent)}
          mode="edit"
          onCancel={() => setEditingEvent(null)}
          onSubmit={updateEvent}
          submitLabel="Save changes"
        />
      )}
      <section aria-label="Manage events" className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">Events</h2>
        {events.map((event) => (
          <article
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            key={event._id}
          >
            <h3 className="text-lg font-semibold text-slate-900">
              {event.name}
            </h3>
            <p className="text-sm text-slate-600">
              {event.eventCode} · {event.venue} · {event.seatsAvailable} seats
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                className="rounded-md border border-slate-300 px-4 py-2 font-medium text-slate-700"
                onClick={() => setEditingEvent(event)}
                type="button"
              >
                Edit {event.name}
              </button>
              <button
                className="rounded-md border border-red-300 px-4 py-2 font-medium text-red-700"
                onClick={() => void deleteEvent(event._id)}
                type="button"
              >
                Delete {event.name}
              </button>
            </div>
            <EventSeatsForm
              eventId={event._id}
              eventName={event.name}
              onSubmit={addSeats}
            />
          </article>
        ))}
      </section>
    </main>
  );
}

export default AdminPanel;
