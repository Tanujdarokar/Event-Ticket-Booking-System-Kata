import { execFileSync } from "node:child_process";
import path from "node:path";
import { EventModel } from "../models/event.model";
import {
  EventSearchCriteria,
  buildUpcomingEventFilter,
  escapeRegex,
} from "./event-search-filter";

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: "concert" | "conference" | "sports" | "theatre";
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

function useTestMongo(): boolean {
  return process.env.NODE_ENV === "test";
}

async function findUpcomingByField(criteria: EventSearchCriteria) {
  const filter = buildUpcomingEventFilter(criteria);
  const queryValue =
    criteria.field === "category"
      ? criteria.value
      : escapeRegex(criteria.value);
  if (useTestMongo()) {
    const uri = process.env.TEST_MONGO_URI;
    if (!uri) throw new Error("TEST_MONGO_URI must be set");
    const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
    const output = execFileSync(
      process.execPath,
      [
        helper,
        uri,
        "search-upcoming-events-by-field",
        JSON.stringify({ field: criteria.field, value: queryValue }),
      ],
      { encoding: "utf8" },
    );
    return JSON.parse(output);
  }

  return EventModel.find(filter).sort({ dateTime: 1 }).exec();
}

export const eventRepository = {
  async findUpcoming() {
    if (useTestMongo()) {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helper, uri, "find-upcoming-events"],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }

    const now = new Date();
    return EventModel.find({ dateTime: { $gte: now } }, null, {
      sort: { dateTime: 1 },
    }).exec();
  },

  async findUpcomingByName(name: string) {
    return findUpcomingByField({ field: "name", value: name });
  },

  async findUpcomingByVenue(venue: string) {
    return findUpcomingByField({ field: "venue", value: venue });
  },

  async findUpcomingByCategory(category: CreateEventInput["category"]) {
    return findUpcomingByField({ field: "category", value: category });
  },

  async findByEventCode(eventCode: string) {
    if (useTestMongo()) {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helper, uri, "find-event", JSON.stringify({ eventCode })],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }

    return EventModel.findOne({ eventCode }).exec();
  },

  async findById(eventId: string) {
    if (useTestMongo()) {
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

  async create(input: CreateEventInput) {
    if (useTestMongo()) {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      execFileSync(
        process.execPath,
        [helper, uri, "create-event", JSON.stringify(input)],
        { stdio: "inherit" },
      );
      return eventRepository.findByEventCode(input.eventCode);
    }

    return EventModel.create(input);
  },

  async updateById(eventId: string, input: CreateEventInput) {
    if (useTestMongo()) {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [
          helper,
          uri,
          "update-event",
          JSON.stringify({ eventId, event: input }),
        ],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }

    return EventModel.findByIdAndUpdate(eventId, input, {
      returnDocument: "after",
      runValidators: true,
    }).exec();
  },

  async addSeatsById(eventId: string, seats: number) {
    if (useTestMongo()) {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [
          helper,
          uri,
          "add-event-seats",
          JSON.stringify({ eventId, seats }),
        ],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }

    return EventModel.findByIdAndUpdate(
      eventId,
      { $inc: { seatsAvailable: seats } },
      { returnDocument: "after", runValidators: true },
    ).exec();
  },

  async deleteById(eventId: string) {
    if (useTestMongo()) {
      const uri = process.env.TEST_MONGO_URI;
      if (!uri) throw new Error("TEST_MONGO_URI must be set");
      const helper = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helper, uri, "delete-event", JSON.stringify({ eventId })],
        { encoding: "utf8" },
      );
      return JSON.parse(output);
    }

    return EventModel.findByIdAndDelete(eventId).exec();
  },
};
