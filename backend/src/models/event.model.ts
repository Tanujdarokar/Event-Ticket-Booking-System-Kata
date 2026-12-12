import mongoose, { Document, InferSchemaType, Model } from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    eventCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["concert", "conference", "sports", "theatre"],
    },
    dateTime: { type: Date, required: true },
    ticketPrice: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 1 },
  },
  { timestamps: true },
);

export type EventRecord = InferSchemaType<typeof eventSchema> & Document;

export const EventModel: Model<EventRecord> =
  mongoose.models.Event ?? mongoose.model<EventRecord>("Event", eventSchema);
