import { useEffect, useState } from "react";
import apiClient from "../api/api-client";

interface EventSummary {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

function EventsDashboard() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      try {
        const response = await apiClient.get<{ events: EventSummary[] }>(
          "/events",
        );
        if (isMounted) setEvents(response.data.events);
      } catch {
        if (isMounted) setHasError(true);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadEvents();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-semibold text-slate-900">Events</h1>
      {isLoading && (
        <p className="text-slate-600" role="status">
          Loading events...
        </p>
      )}
      {!isLoading && hasError && (
        <p className="text-red-700" role="alert">
          Unable to load events. Please try again.
        </p>
      )}
      {!isLoading && !hasError && events.length === 0 && (
        <p className="text-slate-600" role="status">
          No upcoming events found.
        </p>
      )}
      {!isLoading && !hasError && events.length > 0 && (
        <section
          aria-label="Upcoming events"
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {events.map((event) => (
            <article
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              key={event._id}
            >
              <p className="mb-2 text-sm font-medium capitalize text-indigo-700">
                {event.category}
              </p>
              <h2 className="mb-3 text-xl font-semibold text-slate-900">
                {event.name}
              </h2>
              <dl className="space-y-2 text-sm text-slate-600">
                <div>
                  <dt className="sr-only">Venue</dt>
                  <dd>{event.venue}</dd>
                </div>
                <div>
                  <dt className="sr-only">Date and time</dt>
                  <dd>{new Date(event.dateTime).toLocaleString()}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Ticket price</dt>
                  <dd>${event.ticketPrice.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Seats available</dt>
                  <dd>{event.seatsAvailable}</dd>
                </div>
              </dl>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default EventsDashboard;
