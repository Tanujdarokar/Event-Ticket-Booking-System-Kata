import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getHomePath } from "../auth/get-home-path";

function AppNavigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 text-slate-900 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
      >
        <Link
          className="group flex w-fit items-center gap-3"
          to={getHomePath(user?.role)}
        >
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-indigo-600/20 transition duration-200 group-hover:-rotate-3 group-hover:scale-105">
            <svg
              aria-hidden="true"
              className="size-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M4 7.5A2.5 2.5 0 0 0 6.5 5h11A2.5 2.5 0 0 0 20 7.5v2a2.5 2.5 0 0 0 0 5v2a2.5 2.5 0 0 0-2.5 2.5h-11A2.5 2.5 0 0 0 4 16.5v-2a2.5 2.5 0 0 0 0-5v-2Z"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
              <path
                d="M12 8v1m0 2v1m0 2v1"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-slate-950">
              Evently
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Make tonight count
            </span>
          </span>
        </Link>
        {user && (
          <div className="flex flex-wrap items-center gap-1 text-sm font-semibold text-slate-600">
            <NavLink
              className={({ isActive }) =>
                `rounded-full px-4 py-2 transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "hover:bg-slate-100 hover:text-slate-950"
                }`
              }
              to="/events"
            >
              Events
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `rounded-full px-4 py-2 transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "hover:bg-slate-100 hover:text-slate-950"
                }`
              }
              to="/bookings"
            >
              My bookings
            </NavLink>
            {user.role === "admin" && (
              <NavLink
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "hover:bg-slate-100 hover:text-slate-950"
                  }`
                }
                to="/admin"
              >
                Admin panel
              </NavLink>
            )}
            <button
              className="ml-1 rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              onClick={handleLogout}
              type="button"
            >
              Log out
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}

export default AppNavigation;
