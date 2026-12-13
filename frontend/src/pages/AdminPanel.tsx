import { useEffect, useState } from "react";
import apiClient from "../api/api-client";
import { getApiErrorMessage } from "../api/get-api-error-message";
import Toast from "../components/Toast";
import type { EventSummary } from "../types/event";
import EventForm from "./EventForm";
import type { EventFormValues } from "./EventForm";
import EventSeatsForm from "./EventSeatsForm";
import { toEventFormValues, toEventPayload } from "./event-form-mappers";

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
      setError(
        getApiErrorMessage(
          requestError,
          "The request could not be completed. Please try again.",
        ),
      );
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
      setError(
        getApiErrorMessage(
          requestError,
          "The request could not be completed. Please try again.",
        ),
      );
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
      setError(
        getApiErrorMessage(
          requestError,
          "The request could not be completed. Please try again.",
        ),
      );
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
      setError(
        getApiErrorMessage(
          requestError,
          "The request could not be completed. Please try again.",
        ),
      );
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="relative overflow-hidden rounded-[1.75rem] bg-[#171936] px-6 py-7 text-white shadow-xl shadow-indigo-950/10 sm:px-9 sm:py-8">
        <div aria-hidden="true" className="absolute -right-10 -top-32 size-72 rounded-full border border-white/10" />
        <div aria-hidden="true" className="absolute -right-20 -top-12 size-56 rounded-full border border-white/10" />
        <p className="relative text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
          Evently control room
        </p>
        <h1 className="relative mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Admin panel
        </h1>
        <p className="relative mt-2 max-w-xl text-sm leading-6 text-indigo-100/75">
          Create events, keep details up to date, and manage ticket availability.
        </p>
      </header>
      {error && (
        <Toast message={error} onDismiss={() => setError(null)} tone="error" />
      )}
      {feedback && (
        <Toast
          message={feedback}
          onDismiss={() => setFeedback(null)}
          tone="success"
        />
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
          initialValues={toEventFormValues(editingEvent)}
          mode="edit"
          onCancel={() => setEditingEvent(null)}
          onSubmit={updateEvent}
          submitLabel="Save changes"
        />
      )}
      <section aria-label="Manage events" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
              Your listings
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950">
              Events
            </h2>
          </div>
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-500 ring-1 ring-slate-200">
            {events.length} {events.length === 1 ? "event" : "events"}
          </span>
        </div>
        {events.map((event) => (
          <article
            className="group relative overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-900/[0.035] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/[0.08] sm:p-6"
            key={event._id}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
            />
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                    {event.category}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      event.seatsAvailable === 0
                        ? "bg-rose-50 text-rose-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {event.seatsAvailable === 0 ? "Sold out" : "On sale"}
                  </span>
                </div>
                <h3 className="mt-3 break-words text-lg font-semibold text-slate-900">
                  {event.name}
                </h3>
                <p className="mt-1 break-all text-xs font-medium tracking-wide text-slate-500">
                  {event.eventCode}
                </p>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-indigo-50 px-4 py-3 sm:block sm:shrink-0 sm:text-right">
                <p className="text-xs font-medium text-indigo-700">
                  Ticket price
                </p>
                <p className="text-lg font-bold text-indigo-950">
                  ${event.ticketPrice.toFixed(2)}
                </p>
              </div>
            </div>
            <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Venue
                </dt>
                <dd className="mt-1 break-words font-medium text-slate-800">
                  {event.venue}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Date and time
                </dt>
                <dd className="mt-1 break-words font-medium text-slate-800">
                  {new Date(event.dateTime).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Availability
                </dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {event.seatsAvailable} seats
                </dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row">
              <button
                className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:w-auto"
                onClick={() => setEditingEvent(event)}
                type="button"
              >
                Edit {event.name}
              </button>
              <button
                className="inline-flex w-full items-center justify-center rounded-lg border border-rose-200 bg-white px-4 py-2.5 font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:w-auto"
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
