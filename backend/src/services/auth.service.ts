import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { userRepository } from "../repositories/user.repository";
import {
  ConflictError,
  UnauthorizedError,
  ValidationError,
} from "../errors/app-error";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

function validateLoginInput(input: unknown): LoginCredentials {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    !("email" in input) ||
    !("password" in input)
  ) {
    throw new ValidationError("Email and password are required");
  }

  const { email: emailInput, password } = input;
  if (
    typeof emailInput !== "string" ||
    !emailInput.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    throw new ValidationError("Email and password are required");
  }

  const email = emailInput.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ValidationError("Invalid email address");
  }

  return { email, password };
}

export const authService = {
  async login(input: unknown) {
    const { email, password } = validateLoginInput(input);
    const user = await userRepository.findByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const token = jwt.sign(
      { role: user.role },
      process.env.JWT_SECRET as string,
      { subject: String(user._id), expiresIn: "1h" },
    );

    return {
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  },

  async register(input: RegisterInput) {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();
    const password = input.password;

    if (!name || !email || !password) {
      throw new ValidationError(
        "Name, email and password are required",
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new ValidationError("Invalid email address");
    }

    if (password.length < 8) {
      throw new ValidationError(
        "Password must be at least 8 characters",
      );
    }

    if (await userRepository.findByEmail(email)) {
      throw new ConflictError("Email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await userRepository.create({
      name,
      email,
      password: hashedPassword,
    });

    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
  },
};
