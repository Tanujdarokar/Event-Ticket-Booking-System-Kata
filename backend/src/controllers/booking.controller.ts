import { NextFunction, Response } from "express";
import { AppError } from "../errors/app-error";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { bookingService } from "../services/booking.service";

export async function bookEvent(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!request.user) {
      response.status(401).json({ message: "Authentication required" });
      return;
    }

    const eventId = Array.isArray(request.params.id)
      ? request.params.id[0]
      : request.params.id;

    const booking = await bookingService.book(
      eventId,
      request.user.id,
      request.body?.tickets,
    );
    response.status(201).json({ booking });
  } catch (error) {
    if (error instanceof AppError) {
      response.status(error.statusCode).json({ message: error.message });
      return;
    }
    next(error);
  }
}
