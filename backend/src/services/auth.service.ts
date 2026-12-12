import bcrypt from "bcryptjs";
import { userRepository } from "../repositories/user.repository";
import { AppError } from "../errors/app-error";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export const authService = {
  async register(input: RegisterInput) {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();
    const password = input.password;

    if (!name || !email || !password) {
      throw new AppError(
        400,
        "Name, email and password are required",
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new AppError(400, "Invalid email address");
    }

    if (password.length < 8) {
      throw new AppError(
        400,
        "Password must be at least 8 characters",
      );
    }

    if (await userRepository.findByEmail(email)) {
      throw new AppError(409, "Email already exists");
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
