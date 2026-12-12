import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../errors/app-error";
import { bookingRepository } from "../repositories/booking.repository";
import { CreateEventInput, eventRepository } from "../repositories/event.repository";

const EVENT_CATEGORIES = ["concert", "conference", "sports", "theatre"] as const;

function isEventCategory(
  value: unknown,
): value is (typeof EVENT_CATEGORIES)[number] {
  return (
    typeof value === "string" &&
    EVENT_CATEGORIES.some((category) => category === value)
  );
}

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

function validateSearchQuery(query: unknown): {
  name?: string;
  venue?: string;
  category?: (typeof EVENT_CATEGORIES)[number];
} {
  if (!query || typeof query !== "object" || Array.isArray(query)) {
    throw new ValidationError("Invalid search query");
  }

  const search = query as Record<string, unknown>;
  if (
    Object.keys(search).some(
      (key) => key !== "name" && key !== "venue" && key !== "category",
    )
  ) {
    throw new ValidationError("Invalid search query");
  }

  const name = parseSearchText(search.name);
  const venue = parseSearchText(search.venue);
  const category = search.category;
  if (category !== undefined && !isEventCategory(category)) {
    throw new ValidationError("Invalid search query");
  }

  if ([name, venue, category].filter(Boolean).length > 1) {
    throw new ValidationError("Invalid search query");
  }

  return { name, venue, category };
}

function parseSearchText(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new ValidationError("Invalid search query");
  }

  return value.trim() || undefined;
}

export const eventService = {
  async listUpcoming() {
    return eventRepository.findUpcoming();
  },

  async search(query: unknown) {
    const { name, venue, category } = validateSearchQuery(query);
    return name
      ? eventRepository.findUpcomingByName(name)
      : venue
        ? eventRepository.findUpcomingByVenue(venue)
        : category
          ? eventRepository.findUpcomingByCategory(category)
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
