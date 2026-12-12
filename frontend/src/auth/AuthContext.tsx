import {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import type { ReactNode } from "react";

export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  role: UserRole;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeUser(token: string): AuthUser | null {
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

function getStoredUser(): AuthUser | null {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const user = decodeUser(token);
  if (!user) localStorage.removeItem("token");
  return user;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);

  const login = useCallback((token: string) => {
    const authenticatedUser = decodeUser(token);
    if (!authenticatedUser) {
      throw new Error("Login response contained an invalid token");
    }

    localStorage.setItem("token", token);
    setUser(authenticatedUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
