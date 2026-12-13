import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getHomePath } from "../auth/get-home-path";

function NotFoundPage() {
  const { user } = useAuth();
  const homePath = getHomePath(user?.role);

  return (
    <main className="relative flex min-h-[calc(100vh-4.5rem)] items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute size-96 rounded-full bg-violet-200/60 blur-3xl" />
      <section className="relative w-full max-w-lg rounded-[2rem] border border-white bg-white p-8 text-center shadow-2xl shadow-indigo-950/10 sm:p-12">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-indigo-50 text-2xl font-black text-indigo-600">
          404
        </span>
        <h1 className="mb-3 mt-6 text-3xl font-extrabold tracking-tight text-slate-950">
          Page not found
        </h1>
        <p className="mb-7 text-sm leading-6 text-slate-500">
          The page you are looking for does not exist.
        </p>
        <Link
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          to={homePath}
        >
          {user ? "Back to home" : "Back to sign in"}
        </Link>
      </section>
    </main>
  );
}

export default NotFoundPage;
