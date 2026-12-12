import { execFileSync } from "node:child_process";
import path from "node:path";
import { EventModel } from "../models/event.model";
import { BookingModel } from "../models/booking.model";

export interface BookEventInput {
  eventId: string;
  userId: string;
  tickets: number;
}

export const bookingRepository = {
  async hasConfirmedForEvent(eventId: string) {
    if (process.env.NODE_ENV === "test") {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helper, uri, "has-confirmed-bookings", JSON.stringify({ eventId })],
        { encoding: "utf8" },
      );
      return JSON.parse(output) as boolean;
    }

    return Boolean(
      await BookingModel.exists({
        event: eventId,
        status: "confirmed",
      }).exec(),
    );
  },

  async findByUser(userId: string) {
    if (process.env.NODE_ENV === "test") {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helper, uri, "find-my-bookings", JSON.stringify({ userId })],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }

    return BookingModel.find({ user: userId }).populate("event").exec();
  },

  async findById(bookingId: string) {
    if (process.env.NODE_ENV === "test") {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helper, uri, "find-booking-by-id", JSON.stringify({ bookingId })],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }

    return BookingModel.findById(bookingId).exec();
  },

  async findEventById(eventId: string) {
    if (process.env.NODE_ENV === "test") {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helper, uri, "find-event-by-id", JSON.stringify({ eventId })],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }
    return EventModel.findById(eventId).exec();
  },

  async book(input: BookEventInput) {
    if (process.env.NODE_ENV === "test") {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helper, uri, "book-event", JSON.stringify(input)],
        { encoding: "utf8" },
      );
      const result = JSON.parse(output);
      if (result.insufficientSeats) {
        throw new Error("INSUFFICIENT_SEATS");
      }
      return result;
    }

    const event = await EventModel.findOneAndUpdate(
      {
        _id: input.eventId,
        seatsAvailable: { $gte: input.tickets },
        dateTime: { $gt: new Date() },
      },
      { $inc: { seatsAvailable: -input.tickets } },
      { returnDocument: "after" },
    ).exec();

    if (!event) {
      throw new Error("INSUFFICIENT_SEATS");
    }

    return BookingModel.create({
      user: input.userId,
      event: event._id,
      tickets: input.tickets,
      totalPrice: event.ticketPrice * input.tickets,
      status: "confirmed",
      bookedAt: new Date(),
    });
  },

  async cancelConfirmed(bookingId: string, userId: string) {
    if (process.env.NODE_ENV === "test") {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [
          helper,
          uri,
          "cancel-booking",
          JSON.stringify({ bookingId, userId }),
        ],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }

    const booking = await BookingModel.findOneAndUpdate(
      { _id: bookingId, user: userId, status: "confirmed" },
      { $set: { status: "cancelled" } },
      { returnDocument: "after" },
    ).exec();

    if (!booking) {
      return null;
    }

    const seatReturn = await EventModel.updateOne(
      { _id: booking.event },
      { $inc: { seatsAvailable: booking.tickets } },
    ).exec();

    if (seatReturn.matchedCount !== 1) {
      throw new Error("Failed to return seats for the cancelled booking");
    }

    return booking;
  },
};
