import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../errors/app-error";
import { CreateEventInput, eventRepository } from "../repositories/event.repository";

const EVENT_CATEGORIES = ["concert", "conference", "sports", "theatre"] as const;

function validateRequiredFields(input: Partial<CreateEventInput>): void {
  const requiredFields: Array<keyof CreateEventInput> = [
    "eventCode",
    "name",
    "venue",
    "category",
    "dateTime",
    "ticketPrice",
    "seatsAvailable",
  ];

  if (
    requiredFields.some(
      (field) => input[field] === undefined || input[field] === null,
    )
  ) {
    throw new ValidationError("All event fields are required");
  }
}

function parseEventDate(value: Date | string): Date {
  const dateTime = new Date(value);
  if (Number.isNaN(dateTime.getTime())) {
    throw new ValidationError("Invalid event dateTime");
  }
  return dateTime;
}

export const eventService = {
  async listUpcoming() {
    return eventRepository.findUpcoming();
  },

  async create(input: Partial<CreateEventInput>) {
    validateRequiredFields(input);

    if (
      !EVENT_CATEGORIES.includes(
        input.category as (typeof EVENT_CATEGORIES)[number],
      )
    ) {
      throw new ValidationError("Invalid event category");
    }

    if (
      typeof input.ticketPrice !== "number" ||
      input.ticketPrice < 0 ||
      typeof input.seatsAvailable !== "number" ||
      input.seatsAvailable < 1 ||
      !Number.isInteger(input.seatsAvailable)
    ) {
      throw new ValidationError("Invalid ticket price or seats available");
    }

    const dateTime = parseEventDate(input.dateTime as Date);

    const eventCode = String(input.eventCode).trim();
    if (!eventCode) {
      throw new ValidationError("eventCode is required");
    }

    if (await eventRepository.findByEventCode(eventCode)) {
      throw new ConflictError("Event code already exists");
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

  async update(eventId: string, input: Partial<CreateEventInput>) {
    if (!/^[a-f\d]{24}$/i.test(eventId)) {
      throw new ValidationError("Invalid event id");
    }

    const existingEvent = await eventRepository.findById(eventId);
    if (!existingEvent) {
      throw new NotFoundError("Event not found");
    }

    validateRequiredFields(input);

    if (
      !EVENT_CATEGORIES.includes(
        input.category as (typeof EVENT_CATEGORIES)[number],
      )
    ) {
      throw new ValidationError("Invalid event category");
    }

    if (
      typeof input.ticketPrice !== "number" ||
      input.ticketPrice < 0 ||
      typeof input.seatsAvailable !== "number" ||
      input.seatsAvailable < 1 ||
      !Number.isInteger(input.seatsAvailable)
    ) {
      throw new ValidationError("Invalid ticket price or seats available");
    }

    const dateTime = parseEventDate(input.dateTime as Date);
    const eventCode = String(input.eventCode).trim();
    if (!eventCode) {
      throw new ValidationError("eventCode is required");
    }

    if (
      eventCode !== existingEvent.eventCode &&
      await eventRepository.findByEventCode(eventCode)
    ) {
      throw new ConflictError("Event code already exists");
    }

    return eventRepository.updateById(eventId, {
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
