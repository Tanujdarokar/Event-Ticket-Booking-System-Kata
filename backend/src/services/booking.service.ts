import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../errors/app-error";
import { bookingRepository } from "../repositories/booking.repository";

function validateTickets(tickets: number): void {
  if (
    typeof tickets !== "number" ||
    !Number.isInteger(tickets) ||
    tickets < 1
  ) {
    throw new ValidationError(
      "Tickets must be a whole number greater than zero",
    );
  }
}

async function validateCancellation(
  bookingId: string,
  userId: string,
): Promise<void> {
  if (!/^[a-f\d]{24}$/i.test(bookingId)) {
    throw new ValidationError("Invalid booking id");
  }

  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new NotFoundError("Booking not found");
  }

  if (booking.user !== userId) {
    throw new ForbiddenError("Only the booking owner can cancel it");
  }

  if (booking.status !== "confirmed") {
    throw new ConflictError("Booking is already cancelled");
  }

  const event = await bookingRepository.findEventById(String(booking.event));
  if (!event) {
    throw new NotFoundError("Event not found");
  }

  if (new Date(event.dateTime).getTime() <= Date.now()) {
    throw new ValidationError("Cannot cancel after the event starts");
  }
}

export const bookingService = {
  async listForUser(userId: string) {
    return bookingRepository.findByUser(userId);
  },

  async book(eventId: string, userId: string, tickets: number) {
    const event = await bookingRepository.findEventById(eventId);
    if (!event) {
      throw new NotFoundError("Event not found");
    }

    validateTickets(tickets);

    if (tickets > event.seatsAvailable) {
      throw new ValidationError("Not enough seats available");
    }

    if (new Date(event.dateTime).getTime() <= Date.now()) {
      throw new ValidationError("Past events cannot be booked");
    }

    try {
      return await bookingRepository.book({ eventId, userId, tickets });
    } catch (error) {
      if (error instanceof Error && error.message === "INSUFFICIENT_SEATS") {
        throw new ValidationError("Not enough seats available");
      }
      throw error;
    }
  },

  async cancel(bookingId: string, userId: string) {
    await validateCancellation(bookingId, userId);
    const cancelledBooking = await bookingRepository.cancelConfirmed(
      bookingId,
      userId,
    );
    if (!cancelledBooking) {
      throw new ConflictError("Booking is already cancelled");
    }

    return cancelledBooking;
  },
};
