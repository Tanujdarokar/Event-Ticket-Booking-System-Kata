import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { ForbiddenError, UnauthorizedError } from "../errors/app-error";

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
    next(new UnauthorizedError());
    return;
  }

  try {
    const payload = jwt.verify(
      authorization.slice(7),
      process.env.JWT_SECRET as string,
    ) as JwtPayload;

    if (!payload.sub || !["user", "admin"].includes(String(payload.role))) {
      next(new UnauthorizedError("Malformed authentication token"));
      return;
    }

    request.user = {
      id: String(payload.sub),
      role: payload.role as "user" | "admin",
    };
    next();
  } catch {
    next(
      new UnauthorizedError(
        "Invalid or expired authentication token",
      ),
    );
  }
}

export function requireAdmin(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
): void {
  if (request.user?.role !== "admin") {
    next(new ForbiddenError("Admin access required"));
    return;
  }

  next();
}
