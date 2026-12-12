import { AppError } from "../errors/app-error";
import { CreateEventInput, eventRepository } from "../repositories/event.repository";

export const eventService = {
  async create(input: Partial<CreateEventInput>) {
    const requiredFields = [
      "eventCode",
      "name",
      "venue",
      "category",
      "dateTime",
      "ticketPrice",
      "seatsAvailable",
    ];

    if (requiredFields.some((field) => input[field as keyof CreateEventInput] === undefined)) {
      throw new AppError(400, "All event fields are required");
    }

    if (
      !["concert", "conference", "sports", "theatre"].includes(
        String(input.category),
      )
    ) {
      throw new AppError(400, "Invalid event category");
    }

    if (
      typeof input.ticketPrice !== "number" ||
      input.ticketPrice < 0 ||
      typeof input.seatsAvailable !== "number" ||
      input.seatsAvailable < 1 ||
      !Number.isInteger(input.seatsAvailable)
    ) {
      throw new AppError(400, "Invalid ticket price or seats available");
    }

    const dateTime = new Date(String(input.dateTime));
    if (Number.isNaN(dateTime.getTime())) {
      throw new AppError(400, "Invalid event dateTime");
    }

    const eventCode = String(input.eventCode).trim();
    if (!eventCode) {
      throw new AppError(400, "eventCode is required");
    }

    if (await eventRepository.findByEventCode(eventCode)) {
      throw new AppError(409, "Event code already exists");
    }

    return eventRepository.create({
      eventCode,
      name: String(input.name).trim(),
      venue: String(input.venue).trim(),
      category: input.category as CreateEventInput["category"],
      dateTime,
      ticketPrice: input.ticketPrice,
      seatsAvailable: input.seatsAvailable,
    });
  },
};
