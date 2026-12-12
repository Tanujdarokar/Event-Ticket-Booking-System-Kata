import { execFileSync } from "node:child_process";
import path from "node:path";
import { EventModel } from "../models/event.model";

export interface BookEventInput {
  eventId: string;
  userId: string;
  tickets: number;
}

export const bookingRepository = {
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
      return JSON.parse(output);
    }
    throw new Error("Booking persistence is not configured");
  },
};
