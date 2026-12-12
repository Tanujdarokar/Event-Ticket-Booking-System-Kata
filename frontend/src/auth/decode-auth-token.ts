import type { AuthUser } from "./AuthContext";

export function decodeAuthToken(token: string): AuthUser | null {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;

    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const paddedBase64 = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const payload: unknown = JSON.parse(atob(paddedBase64));

    if (typeof payload !== "object" || payload === null) return null;
    const claims = payload as Record<string, unknown>;

    if (
      typeof claims.sub !== "string" ||
      (claims.role !== "user" && claims.role !== "admin") ||
      typeof claims.exp !== "number" ||
      claims.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return { id: claims.sub, role: claims.role };
  } catch {
    return null;
  }
}
