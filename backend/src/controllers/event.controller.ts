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
