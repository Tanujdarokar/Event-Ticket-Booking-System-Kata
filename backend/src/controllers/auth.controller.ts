import { NextFunction, Request, Response } from "express";
import {
  authService,
  AuthValidationError,
  DuplicateEmailError,
} from "../services/auth.service";

export async function register(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await authService.register(request.body);
    response.status(201).json({ user });
  } catch (error) {
    if (error instanceof AuthValidationError) {
      response.status(400).json({ message: error.message });
      return;
    }

    if (error instanceof DuplicateEmailError) {
      response.status(409).json({ message: error.message });
      return;
    }

    next(error);
  }
}
