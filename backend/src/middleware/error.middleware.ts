import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";

export function notFoundHandler(
  _request: Request,
  response: Response,
  _next: NextFunction,
): void {
  response.status(404).json({
    statusCode: 404,
    message: "Route not found",
  });
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
): void {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      statusCode: error.statusCode,
      message: error.message,
    });
    return;
  }

  const message =
    error instanceof Error ? error.message : "Internal server error";
  response.status(500).json({
    statusCode: 500,
    message,
  });
}
