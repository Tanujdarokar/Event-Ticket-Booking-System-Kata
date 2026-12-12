import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import App from "../App";
import apiClient from "../api/api-client";

function CurrentPath() {
  const { pathname } = useLocation();
  return <output data-testid="current-path">{pathname}</output>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <CurrentPath />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("authentication forms", () => {
  it("shows a validation message for an invalid registration email", async () => {
    const post = vi.spyOn(apiClient, "post");
    renderAt("/register");

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "not-an-email" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "StrongPassword1!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Enter a valid email address.")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("shows the registration API error", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue({
      response: { data: { message: "Email already exists" } },
    });
    renderAt("/register");

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "StrongPassword1!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Email already exists")).toBeTruthy();
  });

  it("redirects to login after registration succeeds", async () => {
    vi.spyOn(apiClient, "post").mockResolvedValue({
      data: { user: { id: "user-1" } },
    });
    renderAt("/register");

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "StrongPassword1!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(screen.getByTestId("current-path").textContent).toBe("/login");
    });
  });

  it("shows the login API error", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue({
      response: { data: { message: "Invalid email or password" } },
    });
    renderAt("/login");

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password")).toBeTruthy();
  });

  it("stores the login JWT and redirects to events", async () => {
    vi.spyOn(apiClient, "post").mockResolvedValue({
      data: { token: "signed-jwt" },
    });
    renderAt("/login");

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "StrongPassword1!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe("signed-jwt");
      expect(screen.getByTestId("current-path").textContent).toBe("/events");
    });
    expect(await screen.findByRole("heading", { name: "Events" })).toBeTruthy();
  });
});
