import { AppError } from "../errors/app-error";
import { bookingRepository } from "../repositories/booking.repository";

export const bookingService = {
  async book(eventId: string, userId: string, tickets: number) {
    const event = await bookingRepository.findEventById(eventId);
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (
      typeof tickets !== "number" ||
      !Number.isInteger(tickets) ||
      tickets < 1
    ) {
      throw new AppError(400, "Tickets must be a whole number greater than zero");
    }

    if (tickets > event.seatsAvailable) {
      throw new AppError(400, "Not enough seats available");
    }

    if (new Date(event.dateTime).getTime() <= Date.now()) {
      throw new AppError(400, "Past events cannot be booked");
    }

    return bookingRepository.book({ eventId, userId, tickets });
  },
};
