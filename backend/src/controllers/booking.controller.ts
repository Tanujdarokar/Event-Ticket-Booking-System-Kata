import { NextFunction, Response } from "express";
import { AppError } from "../errors/app-error";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { bookingService } from "../services/booking.service";

function getCallerId(
  request: AuthenticatedRequest,
  response: Response,
): string | null {
  if (!request.user) {
    response.status(401).json({ message: "Authentication required" });
    return null;
  }
  return request.user.id;
}

export async function bookEvent(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const callerId = getCallerId(request, response);
    if (!callerId) {
      return;
    }

    const eventId = Array.isArray(request.params.id)
      ? request.params.id[0]
      : request.params.id;

    const booking = await bookingService.book(
      eventId,
      callerId,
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

export async function listMyBookings(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const callerId = getCallerId(request, response);
    if (!callerId) {
      return;
    }

    const bookings = await bookingService.listForUser(callerId);
    response.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
}
