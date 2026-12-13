import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  validateAuthForm,
  type AuthFormValues,
  type AuthMode,
} from "./auth-validation";

interface AuthFormProps {
  mode: AuthMode;
  serverError: string | null;
  onSubmit: (values: AuthFormValues) => Promise<void>;
}

function AuthForm({ mode, serverError, onSubmit }: AuthFormProps) {
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const values: AuthFormValues = {
      ...(isRegister ? { name: name.trim() } : {}),
      email: email.trim(),
      password,
    };
    const error = validateAuthForm(mode, values);
    setValidationError(error);
    if (error) return;

    await onSubmit(values);
  }

  return (
    <main className="relative flex min-h-[calc(100vh-4.5rem)] items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute -left-32 top-12 size-80 rounded-full bg-violet-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -right-24 size-96 rounded-full bg-indigo-200/50 blur-3xl" />
      <section className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white bg-white shadow-2xl shadow-indigo-950/10 md:grid-cols-[1fr_0.9fr]">
        <div className="p-6 sm:p-10 lg:p-12">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-indigo-700">
            <span className="size-1.5 rounded-full bg-fuchsia-500" />
            Evently member access
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            {isRegister ? "Create your account" : "Sign in"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            {isRegister
              ? "Join Evently and start making plans worth looking forward to."
              : "Welcome back. Your next great night is just a few clicks away."}
          </p>
          <form className="mt-8 space-y-5" noValidate onSubmit={handleSubmit}>
            {isRegister && (
            <div>
              <label
                className="mb-1.5 block text-sm font-semibold text-slate-700"
                htmlFor="full-name"
              >
                Full name
              </label>
              <input
                autoComplete="name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                id="full-name"
                onChange={(event) => setName(event.target.value)}
                value={name}
              />
            </div>
            )}
            <div>
              <label
                className="mb-1.5 block text-sm font-semibold text-slate-700"
                htmlFor="email"
              >
                Email
              </label>
              <input
                autoComplete="email"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                id="email"
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                value={email}
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-sm font-semibold text-slate-700"
                htmlFor="password"
              >
                Password
              </label>
              <input
                autoComplete={isRegister ? "new-password" : "current-password"}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                id="password"
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                value={password}
              />
            </div>
            {(validationError || serverError) && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800" role="alert">
                {validationError ?? serverError}
              </p>
            )}
            <button
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              type="submit"
            >
              {isRegister ? "Create account" : "Sign in"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <Link
              className="font-bold text-indigo-700 transition hover:text-violet-700"
              to={isRegister ? "/login" : "/register"}
            >
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
        <aside className="relative hidden min-h-[34rem] flex-col justify-between overflow-hidden bg-[#171936] p-10 text-white md:flex lg:p-12">
          <div className="absolute -right-28 -top-20 size-80 rounded-full border border-white/10" />
          <div className="absolute -right-4 top-4 size-52 rounded-full border border-white/10" />
          <div className="absolute -bottom-24 -left-20 size-80 rounded-full bg-violet-600/30 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-violet-100">
              <span className="size-1.5 rounded-full bg-fuchsia-300" />
              A world of experiences
            </span>
            <h2 className="mt-8 max-w-sm text-4xl font-black leading-tight tracking-tight lg:text-5xl">
              The best stories happen{" "}
              <span className="text-violet-300">out there.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-indigo-100/75">
              Find a show, cheer for your team, discover something new, and make
              a night of it.
            </p>
          </div>
          <div className="relative rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-200">
              Your next favourite memory
            </p>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-600">
                <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24">
                  <path d="M12 3v18m-5-3h8a3 3 0 0 0 0-6h-6a3 3 0 0 1 0-6h8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
                </svg>
              </span>
              <div>
                <p className="font-bold">Find it. Book it. Live it.</p>
                <p className="mt-0.5 text-xs text-indigo-100/65">
                  Great experiences start here.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

export default AuthForm;
