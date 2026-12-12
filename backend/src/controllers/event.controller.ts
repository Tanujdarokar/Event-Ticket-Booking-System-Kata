import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";
import { eventService } from "../services/event.service";

export async function createEvent(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const event = await eventService.create(request.body);
    response.status(201).json({ event });
  } catch (error) {
    if (error instanceof AppError) {
      response.status(error.statusCode).json({ message: error.message });
      return;
    }
    next(error);
  }
}

export async function updateEvent(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = Array.isArray(request.params.id)
      ? request.params.id[0]
      : request.params.id;
    const event = await eventService.update(eventId, request.body);
    response.status(200).json({ event });
  } catch (error) {
    if (error instanceof AppError) {
      response.status(error.statusCode).json({ message: error.message });
      return;
    }
    next(error);
  }
}

export async function deleteEvent(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = Array.isArray(request.params.id)
      ? request.params.id[0]
      : request.params.id;
    const event = await eventService.delete(eventId);
    response.status(200).json({ event });
  } catch (error) {
    if (error instanceof AppError) {
      response.status(error.statusCode).json({ message: error.message });
      return;
    }
    next(error);
  }
}

export async function addEventSeats(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const eventId = Array.isArray(request.params.id)
      ? request.params.id[0]
      : request.params.id;
    const event = await eventService.addSeats(eventId, request.body);
    response.status(200).json({ event });
  } catch (error) {
    if (error instanceof AppError) {
      response.status(error.statusCode).json({ message: error.message });
      return;
    }
    next(error);
  }
}

export async function listUpcomingEvents(
  _request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const events = await eventService.listUpcoming();
    response.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

export async function searchEvents(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const events = await eventService.search(request.query);
    response.status(200).json({ events });
  } catch (error) {
    if (error instanceof AppError) {
      response.status(error.statusCode).json({ message: error.message });
      return;
    }
    next(error);
  }
}
