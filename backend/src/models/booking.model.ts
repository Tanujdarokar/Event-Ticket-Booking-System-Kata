import mongoose, { Document, InferSchemaType, Model } from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: { type: String, required: true },
    event: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Event" },
    tickets: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    bookedAt: { type: Date, required: true, default: Date.now },
    status: { type: String, enum: ["confirmed", "cancelled"], required: true },
  },
  { timestamps: true },
);

export type BookingRecord = InferSchemaType<typeof bookingSchema> & Document;

export const BookingModel: Model<BookingRecord> =
  mongoose.models.Booking ??
  mongoose.model<BookingRecord>("Booking", bookingSchema);
