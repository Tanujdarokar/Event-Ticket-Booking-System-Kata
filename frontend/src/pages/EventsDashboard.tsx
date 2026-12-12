import { useEffect, useState } from "react";
import apiClient from "../api/api-client";
import EventsResults from "./EventsResults";
import type { EventsState } from "./EventsResults";
import type { EventSummary } from "../types/event";

function EventsDashboard() {
  const [state, setState] = useState<EventsState>({ status: "loading" });

  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      try {
        const response = await apiClient.get<{ events: EventSummary[] }>(
          "/events",
        );
        if (isMounted) {
          setState({ status: "success", events: response.data.events });
        }
      } catch {
        if (isMounted) setState({ status: "error" });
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
      <EventsResults state={state} />
    </main>
  );
}

export default EventsDashboard;
