import { Link, useNavigate } from "react-router-dom";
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
    <header className="bg-slate-950 text-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
      >
        <Link
          className="text-lg font-bold tracking-tight"
          to={getHomePath(user?.role)}
        >
          Evently
        </Link>
        {user && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-slate-200">
            <Link className="transition-colors hover:text-white" to="/events">
              Events
            </Link>
            <Link className="transition-colors hover:text-white" to="/bookings">
              My bookings
            </Link>
            {user.role === "admin" && (
              <Link className="transition-colors hover:text-white" to="/admin">
                Admin panel
              </Link>
            )}
            <button
              className="rounded-md border border-slate-700 px-3 py-1 transition-colors hover:border-slate-500 hover:text-white"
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
