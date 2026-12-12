export type AuthMode = "login" | "register";

export interface AuthFormValues {
  name?: string;
  email: string;
  password: string;
}

export function validateAuthForm(
  mode: AuthMode,
  values: AuthFormValues,
): string | null {
  if (mode === "register" && !values.name?.trim()) {
    return "Enter your full name.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    return "Enter a valid email address.";
  }

  if (!values.password || (mode === "register" && values.password.length < 8)) {
    return mode === "register"
      ? "Password must be at least 8 characters."
      : "Enter your password.";
  }

  return null;
}
