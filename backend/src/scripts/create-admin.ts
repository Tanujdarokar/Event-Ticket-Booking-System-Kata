import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { UserModel } from "../models/user.model";

dotenv.config();

async function createAdmin(): Promise<void> {
  const mongoUri = process.env.MONGO_URI;
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!mongoUri) {
    throw new Error("MONGO_URI must be set in backend/.env");
  }
  if (!name || !email || !password) {
    throw new Error(
      "ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set",
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address");
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }

  await mongoose.connect(mongoUri);
  try {
    const hashedPassword = await bcrypt.hash(password, 12);
    const existingUser = await UserModel.findOne({ email }).exec();

    if (existingUser) {
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.role = "admin";
      await existingUser.save();
    } else {
      await UserModel.create({
        name,
        email,
        password: hashedPassword,
        role: "admin",
      });
    }

    console.log(`Admin account provisioned for ${email}.`);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Admin provisioning failed: ${message}`);
  process.exitCode = 1;
});
