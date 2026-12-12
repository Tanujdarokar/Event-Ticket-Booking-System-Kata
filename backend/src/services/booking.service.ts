import { AppError } from "../errors/app-error";
import { bookingRepository } from "../repositories/booking.repository";

function validateTickets(tickets: number): void {
  if (
    typeof tickets !== "number" ||
    !Number.isInteger(tickets) ||
    tickets < 1
  ) {
    throw new AppError(
      400,
      "Tickets must be a whole number greater than zero",
    );
  }
}

export const bookingService = {
  async listForUser(userId: string) {
    return bookingRepository.findByUser(userId);
  },

  async book(eventId: string, userId: string, tickets: number) {
    const event = await bookingRepository.findEventById(eventId);
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    validateTickets(tickets);

    if (tickets > event.seatsAvailable) {
      throw new AppError(400, "Not enough seats available");
    }

    if (new Date(event.dateTime).getTime() <= Date.now()) {
      throw new AppError(400, "Past events cannot be booked");
    }

    try {
      return await bookingRepository.book({ eventId, userId, tickets });
    } catch (error) {
      if (error instanceof Error && error.message === "INSUFFICIENT_SEATS") {
        throw new AppError(400, "Not enough seats available");
      }
      throw error;
    }
  },
};
