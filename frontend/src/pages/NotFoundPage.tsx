import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getHomePath } from "../auth/get-home-path";

function NotFoundPage() {
  const { user } = useAuth();
  const homePath = getHomePath(user?.role);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <section className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow">
        <h1 className="mb-3 text-2xl font-semibold text-slate-900">
          Page not found
        </h1>
        <p className="mb-6 text-sm text-slate-600">
          The page you are looking for does not exist.
        </p>
        <Link
          className="inline-block rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
          to={homePath}
        >
          {user ? "Back to home" : "Back to sign in"}
        </Link>
      </section>
    </main>
  );
}

export default NotFoundPage;
