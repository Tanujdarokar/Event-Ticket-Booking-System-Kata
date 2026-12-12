import mongoose, { Document, InferSchemaType, Model } from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true },
);

export type User = InferSchemaType<typeof userSchema> & Document;

export const UserModel: Model<User> =
  mongoose.models.User ?? mongoose.model<User>("User", userSchema);
