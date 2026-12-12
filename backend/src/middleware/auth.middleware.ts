import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: "user" | "admin";
  };
}

export function authenticate(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
): void {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    response.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const payload = jwt.verify(
      authorization.slice(7),
      process.env.JWT_SECRET as string,
    ) as JwtPayload;

    if (!payload.sub || !["user", "admin"].includes(String(payload.role))) {
      response.status(401).json({ message: "Malformed authentication token" });
      return;
    }

    request.user = {
      id: String(payload.sub),
      role: payload.role as "user" | "admin",
    };
    next();
  } catch {
    response.status(401).json({ message: "Invalid or expired authentication token" });
  }
}

export function requireAdmin(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
): void {
  if (request.user?.role !== "admin") {
    response.status(403).json({ message: "Admin access required" });
    return;
  }

  next();
}
