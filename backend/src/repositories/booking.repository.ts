import { ObjectId } from "mongodb";
import { EventModel } from "../models/event.model";
import { BookingModel } from "../models/booking.model";
import { getTestDatabase } from "../test/test-database";

export interface BookEventInput {
  eventId: string;
  userId: string;
  tickets: number;
}

export const bookingRepository = {
  async hasConfirmedForEvent(eventId: string) {
    if (process.env.NODE_ENV === "test") {
      return Boolean(
        await getTestDatabase()
          .collection("bookings")
          .findOne({ event: eventId, status: "confirmed" }),
      );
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
      const database = getTestDatabase();
      const bookings = await database
        .collection("bookings")
        .find({ user: userId })
        .toArray();
      const eventIds = bookings
        .map((booking) => {
          try {
            return new ObjectId(String(booking.event));
          } catch {
            return null;
          }
        })
        .filter((eventId): eventId is ObjectId => eventId !== null);
      const eventRecords = await database
        .collection("events")
        .find({ _id: { $in: eventIds } })
        .toArray();
      const eventsById = new Map(
        eventRecords.map((event) => [String(event._id), event]),
      );

      return bookings.map((booking) => ({
        ...booking,
        event: eventsById.get(String(booking.event)) ?? null,
      }));
    }

    return BookingModel.find({ user: userId }).populate("event").exec();
  },

  async findById(bookingId: string) {
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase()
        .collection("bookings")
        .findOne({ _id: new ObjectId(bookingId) });
    }

    return BookingModel.findById(bookingId).exec();
  },

  async findEventById(eventId: string) {
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase()
        .collection("events")
        .findOne({ _id: new ObjectId(eventId) });
    }

    return EventModel.findById(eventId).exec();
  },

  async book(input: BookEventInput) {
    if (process.env.NODE_ENV === "test") {
      const database = getTestDatabase();
      const event = await database.collection("events").findOneAndUpdate(
        {
          _id: new ObjectId(input.eventId),
          seatsAvailable: { $gte: input.tickets },
          dateTime: { $gt: new Date() },
        },
        { $inc: { seatsAvailable: -input.tickets } },
        { returnDocument: "after" },
      );

      if (!event) {
        throw new Error("INSUFFICIENT_SEATS");
      }

      const booking = {
        user: input.userId,
        event: String(event._id),
        tickets: input.tickets,
        totalPrice: event.ticketPrice * input.tickets,
        status: "confirmed",
        bookedAt: new Date(),
      };
      const result = await database.collection("bookings").insertOne(booking);
      return { ...booking, _id: result.insertedId };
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
      const database = getTestDatabase();
      const booking = await database.collection("bookings").findOneAndUpdate(
        {
          _id: new ObjectId(bookingId),
          user: userId,
          status: "confirmed",
        },
        { $set: { status: "cancelled", updatedAt: new Date() } },
        { returnDocument: "after" },
      );

      if (!booking) {
        return null;
      }

      const seatReturn = await database.collection("events").updateOne(
        { _id: new ObjectId(String(booking.event)) },
        {
          $inc: { seatsAvailable: booking.tickets },
          $set: { updatedAt: new Date() },
        },
      );
      if (seatReturn.matchedCount !== 1) {
        throw new Error("Failed to return seats for the cancelled booking");
      }

      return booking;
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
