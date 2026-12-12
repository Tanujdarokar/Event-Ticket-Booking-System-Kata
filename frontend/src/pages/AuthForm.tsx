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
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <section className="w-full max-w-md rounded-xl bg-white p-8 shadow">
        <h1 className="mb-6 text-2xl font-semibold text-slate-900">
          {isRegister ? "Create your account" : "Sign in"}
        </h1>
        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          {isRegister && (
            <div>
              <label
                className="mb-1 block text-sm font-medium text-slate-700"
                htmlFor="full-name"
              >
                Full name
              </label>
              <input
                autoComplete="name"
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                id="full-name"
                onChange={(event) => setName(event.target.value)}
                value={name}
              />
            </div>
          )}
          <div>
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor="email"
            >
              Email
            </label>
            <input
              autoComplete="email"
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              value={email}
            />
          </div>
          <div>
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor="password"
            >
              Password
            </label>
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              id="password"
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              value={password}
            />
          </div>
          {(validationError || serverError) && (
            <p className="text-sm text-red-700" role="alert">
              {validationError ?? serverError}
            </p>
          )}
          <button
            className="w-full rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
            type="submit"
          >
            {isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-600">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            className="font-medium text-indigo-600 hover:text-indigo-700"
            to={isRegister ? "/login" : "/register"}
          >
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}

export default AuthForm;
