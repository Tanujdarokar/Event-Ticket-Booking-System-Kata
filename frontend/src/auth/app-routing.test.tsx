import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import App from "../App";
import apiClient from "../api/api-client";
import { AuthProvider } from "./AuthContext";
import LoginPage from "../pages/LoginPage";

function createToken(role: "user" | "admin") {
  const payload = btoa(
    JSON.stringify({
      sub: `${role}-routing-test-id`,
      role,
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `header.${payload}.signature`;
}

function CurrentPath() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  return (
    <>
      <output data-testid="current-path">{pathname}</output>
      <output data-testid="navigation-type">{navigationType}</output>
    </>
  );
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

describe("app routing", () => {
  describe('root "/" redirect', () => {
    it("redirects logged-out users to /login", async () => {
      renderAt("/");

      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/login");
      });
    });

    it("redirects logged-in regular users to /events", async () => {
      localStorage.setItem("token", createToken("user"));
      vi.spyOn(apiClient, "get").mockResolvedValue({
        data: { events: [] },
      } as never);

      renderAt("/");

      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/events");
      });
    });

    it("redirects logged-in admins to /admin", async () => {
      localStorage.setItem("token", createToken("admin"));
      vi.spyOn(apiClient, "get").mockResolvedValue({
        data: { events: [] },
      } as never);

      renderAt("/");

      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/admin");
      });
    });
  });

  describe("guest-only /login and /register routes", () => {
    it("allows logged-out users to view /login and /register", () => {
      const loginRender = renderAt("/login");
      expect(
        screen.getByRole("heading", { name: "Sign in" }),
      ).toBeTruthy();
      expect(screen.getByTestId("current-path").textContent).toBe("/login");
      loginRender.unmount();

      renderAt("/register");
      expect(
        screen.getByRole("heading", { name: "Create your account" }),
      ).toBeTruthy();
      expect(screen.getByTestId("current-path").textContent).toBe("/register");
    });

    it("redirects logged-in regular users from /login and /register to /events", async () => {
      localStorage.setItem("token", createToken("user"));
      vi.spyOn(apiClient, "get").mockResolvedValue({
        data: { events: [] },
      } as never);

      const loginRender = renderAt("/login");
      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/events");
      });
      loginRender.unmount();

      renderAt("/register");
      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/events");
      });
    });

    it("redirects logged-in admins from /login and /register to /admin", async () => {
      localStorage.setItem("token", createToken("admin"));
      vi.spyOn(apiClient, "get").mockResolvedValue({
        data: { events: [] },
      } as never);

      const loginRender = renderAt("/login");
      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/admin");
      });
      loginRender.unmount();

      renderAt("/register");
      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/admin");
      });
    });
  });

  describe("role-based post-login redirect", () => {
    function renderLoginOnly() {
      return render(
        <AuthProvider>
          <MemoryRouter initialEntries={["/login"]}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/events" element={<p>Events destination</p>} />
              <Route path="/admin" element={<p>Admin destination</p>} />
            </Routes>
            <CurrentPath />
          </MemoryRouter>
        </AuthProvider>,
      );
    }

    it("redirects regular users to /events after login", async () => {
      vi.spyOn(apiClient, "post").mockResolvedValue({
        data: { token: createToken("user"), user: { role: "user" } },
      } as never);

      renderLoginOnly();
      fireEvent.change(screen.getByLabelText("Email"), {
        target: { value: "user@example.com" },
      });
      fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "StrongPassword1!" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/events");
      });
    });

    it("redirects admins to /admin after login", async () => {
      vi.spyOn(apiClient, "post").mockResolvedValue({
        data: { token: createToken("admin"), user: { role: "admin" } },
      } as never);

      renderLoginOnly();
      fireEvent.change(screen.getByLabelText("Email"), {
        target: { value: "admin@example.com" },
      });
      fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "StrongPassword1!" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/admin");
      });
    });
  });

  describe('catch-all "*" NotFound page', () => {
    it("shows NotFound without redirecting and links to /login when logged out", () => {
      renderAt("/does-not-exist");

      expect(screen.getByTestId("current-path").textContent).toBe(
        "/does-not-exist",
      );
      expect(
        screen.getByRole("heading", { name: /not found/i }),
      ).toBeTruthy();
      expect(screen.getByRole("link", { name: /back/i }).getAttribute("href")).toBe(
        "/login",
      );
    });

    it("shows NotFound without redirecting and links to /events when logged in as user", () => {
      localStorage.setItem("token", createToken("user"));
      renderAt("/does-not-exist");

      expect(screen.getByTestId("current-path").textContent).toBe(
        "/does-not-exist",
      );
      expect(
        screen.getByRole("heading", { name: /not found/i }),
      ).toBeTruthy();
      expect(screen.getByRole("link", { name: /back/i }).getAttribute("href")).toBe(
        "/events",
      );
    });

    it("shows NotFound without redirecting and links to /admin when logged in as admin", () => {
      localStorage.setItem("token", createToken("admin"));
      renderAt("/does-not-exist");

      expect(screen.getByTestId("current-path").textContent).toBe(
        "/does-not-exist",
      );
      expect(
        screen.getByRole("heading", { name: /not found/i }),
      ).toBeTruthy();
      expect(screen.getByRole("link", { name: /back/i }).getAttribute("href")).toBe(
        "/admin",
      );
    });
  });

  describe("navigation visibility and logout", () => {
    it("hides protected links and logout button when logged out", () => {
      renderAt("/login");
      const nav = screen.getByRole("navigation", { name: "Main navigation" });

      expect(within(nav).queryByRole("link", { name: "Events" })).toBeNull();
      expect(
        within(nav).queryByRole("link", { name: "My bookings" }),
      ).toBeNull();
      expect(
        within(nav).queryByRole("link", { name: "Admin panel" }),
      ).toBeNull();
      expect(
        within(nav).queryByRole("button", { name: "Log out" }),
      ).toBeNull();
    });

    it("shows Events, My bookings, and Log out for regular users, but hides Admin panel", async () => {
      localStorage.setItem("token", createToken("user"));
      vi.spyOn(apiClient, "get").mockResolvedValue({
        data: { events: [] },
      } as never);

      renderAt("/events");
      const nav = await screen.findByRole("navigation", {
        name: "Main navigation",
      });

      expect(within(nav).getByRole("link", { name: "Events" })).toBeTruthy();
      expect(
        within(nav).getByRole("link", { name: "My bookings" }),
      ).toBeTruthy();
      expect(
        within(nav).queryByRole("link", { name: "Admin panel" }),
      ).toBeNull();
      expect(
        within(nav).getByRole("button", { name: "Log out" }),
      ).toBeTruthy();
    });

    it("shows Admin panel link only for admins", async () => {
      localStorage.setItem("token", createToken("admin"));
      vi.spyOn(apiClient, "get").mockResolvedValue({
        data: { events: [] },
      } as never);

      renderAt("/admin");
      const nav = await screen.findByRole("navigation", {
        name: "Main navigation",
      });

      expect(
        within(nav).getByRole("link", { name: "Admin panel" }),
      ).toBeTruthy();
      expect(
        within(nav).getByRole("button", { name: "Log out" }),
      ).toBeTruthy();
    });

    it("clears token and user session and navigates to /login with replace on Log out", async () => {
      const token = createToken("user");
      localStorage.setItem("token", token);

      renderAt("/does-not-exist");
      const nav = screen.getByRole("navigation", { name: "Main navigation" });
      fireEvent.click(within(nav).getByRole("button", { name: "Log out" }));

      await waitFor(() => {
        expect(screen.getByTestId("current-path").textContent).toBe("/login");
      });
      expect(screen.getByTestId("navigation-type").textContent).toBe("REPLACE");
      expect(localStorage.getItem("token")).toBeNull();
      expect(within(nav).queryByRole("link", { name: "Events" })).toBeNull();
    });
  });
});
