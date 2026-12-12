import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../errors/app-error";
import { bookingRepository } from "../repositories/booking.repository";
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

function validateAndNormalizeEvent(
  input: Partial<CreateEventInput>,
): CreateEventInput {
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

  return {
    eventCode,
    name: String(input.name).trim(),
    venue: String(input.venue).trim(),
    category: input.category as CreateEventInput["category"],
    dateTime,
    ticketPrice: input.ticketPrice,
    seatsAvailable: input.seatsAvailable,
  };
}

async function getExistingEvent(eventId: string) {
  if (!/^[a-f\d]{24}$/i.test(eventId)) {
    throw new ValidationError("Invalid event id");
  }

  const event = await eventRepository.findById(eventId);
  if (!event) {
    throw new NotFoundError("Event not found");
  }

  return event;
}

function validateSeatAddition(input: unknown): number {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    !("seats" in input)
  ) {
    throw new ValidationError("Seats must be a positive whole number");
  }

  const seats = input.seats;
  if (typeof seats !== "number" || !Number.isInteger(seats) || seats < 1) {
    throw new ValidationError("Seats must be a positive whole number");
  }

  return seats;
}

function validateNameSearch(query: unknown): { name?: string } {
  if (!query || typeof query !== "object" || Array.isArray(query)) {
    throw new ValidationError("Invalid search query");
  }

  if (Object.keys(query).some((key) => key !== "name")) {
    throw new ValidationError("Invalid search query");
  }

  if (!("name" in query)) {
    return {};
  }

  const name = query.name;
  if (typeof name !== "string") {
    throw new ValidationError("Invalid search query");
  }

  return { name: name.trim() || undefined };
}

export const eventService = {
  async listUpcoming() {
    return eventRepository.findUpcoming();
  },

  async search(query: unknown) {
    const { name } = validateNameSearch(query);
    return name
      ? eventRepository.findUpcomingByName(name)
      : eventRepository.findUpcoming();
  },

  async create(input: Partial<CreateEventInput>) {
    const event = validateAndNormalizeEvent(input);
    if (await eventRepository.findByEventCode(event.eventCode)) {
      throw new ConflictError("Event code already exists");
    }

    return eventRepository.create(event);
  },

  async update(eventId: string, input: Partial<CreateEventInput>) {
    const existingEvent = await getExistingEvent(eventId);
    const event = validateAndNormalizeEvent(input);

    if (
      event.eventCode !== existingEvent.eventCode &&
      await eventRepository.findByEventCode(event.eventCode)
    ) {
      throw new ConflictError("Event code already exists");
    }

    return eventRepository.updateById(eventId, event);
  },

  async addSeats(eventId: string, input: unknown) {
    const seats = validateSeatAddition(input);
    await getExistingEvent(eventId);
    const event = await eventRepository.addSeatsById(eventId, seats);
    if (!event) {
      throw new NotFoundError("Event not found");
    }

    return event;
  },

  async delete(eventId: string) {
    await getExistingEvent(eventId);

    if (await bookingRepository.hasConfirmedForEvent(eventId)) {
      throw new ConflictError("Cannot delete an event with confirmed bookings");
    }

    const deletedEvent = await eventRepository.deleteById(eventId);
    if (!deletedEvent) {
      throw new NotFoundError("Event not found");
    }

    return deletedEvent;
  },
};
