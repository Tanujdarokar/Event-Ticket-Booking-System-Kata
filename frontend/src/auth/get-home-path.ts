import type { UserRole } from "./AuthContext";

export function getHomePath(role?: UserRole | null): string {
  if (role === "admin") return "/admin";
  if (role === "user") return "/events";
  return "/login";
}
