import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import apiClient from "../api/api-client";

function createUserToken() {
  const payload = btoa(
    JSON.stringify({
      sub: "event-search-user",
      role: "user",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `header.${payload}.signature`;
}

function renderDashboard() {
  localStorage.setItem("token", createUserToken());
  return render(
    <MemoryRouter initialEntries={["/events"]}>
      <App />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("event search and filters", () => {
  it("sends all entered filter values as search query parameters", async () => {
    const get = vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: [] },
    } as never);
    renderDashboard();

    await waitFor(() => {
      expect(get).toHaveBeenCalledWith("/events");
    });

    fireEvent.change(screen.getByLabelText("Search by name"), {
      target: { value: "Jazz night" },
    });
    fireEvent.change(screen.getByLabelText("Venue"), {
      target: { value: "Grand Hall" },
    });
    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "concert" },
    });
    fireEvent.change(screen.getByLabelText("Start date"), {
      target: { value: "2099-01-01" },
    });
    fireEvent.change(screen.getByLabelText("End date"), {
      target: { value: "2099-12-31" },
    });
    fireEvent.change(screen.getByLabelText("Minimum price"), {
      target: { value: "20" },
    });
    fireEvent.change(screen.getByLabelText("Maximum price"), {
      target: { value: "80" },
    });

    await waitFor(() => {
      expect(get).toHaveBeenLastCalledWith("/events/search", {
        params: {
          name: "Jazz night",
          venue: "Grand Hall",
          category: "concert",
          startDate: "2099-01-01",
          endDate: "2099-12-31",
          minPrice: "20",
          maxPrice: "80",
        },
      });
    });
  });

  it("clears filter fields and reloads the unfiltered event list on reset", async () => {
    const get = vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: [] },
    } as never);
    renderDashboard();

    await waitFor(() => {
      expect(get).toHaveBeenCalledWith("/events");
    });

    fireEvent.change(screen.getByLabelText("Search by name"), {
      target: { value: "Jazz night" },
    });
    fireEvent.change(screen.getByLabelText("Venue"), {
      target: { value: "Grand Hall" },
    });
    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "concert" },
    });
    fireEvent.change(screen.getByLabelText("Start date"), {
      target: { value: "2099-01-01" },
    });
    fireEvent.change(screen.getByLabelText("End date"), {
      target: { value: "2099-12-31" },
    });
    fireEvent.change(screen.getByLabelText("Minimum price"), {
      target: { value: "20" },
    });
    fireEvent.change(screen.getByLabelText("Maximum price"), {
      target: { value: "80" },
    });

    await waitFor(() => {
      expect(get).toHaveBeenLastCalledWith("/events/search", {
        params: {
          name: "Jazz night",
          venue: "Grand Hall",
          category: "concert",
          startDate: "2099-01-01",
          endDate: "2099-12-31",
          minPrice: "20",
          maxPrice: "80",
        },
      });
    });

    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));

    await waitFor(() => {
      expect(get).toHaveBeenLastCalledWith("/events");
    });
    expect(
      (screen.getByLabelText("Search by name") as HTMLInputElement).value,
    ).toBe("");
    expect((screen.getByLabelText("Category") as HTMLSelectElement).value).toBe(
      "",
    );
    expect((screen.getByLabelText("Venue") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Start date") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("End date") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Minimum price") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Maximum price") as HTMLInputElement).value).toBe("");
  });
});
