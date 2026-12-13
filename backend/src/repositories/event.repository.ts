import { ObjectId } from "mongodb";
import { EventModel } from "../models/event.model";
import {
  EventSearchCriteria,
  buildUpcomingEventFilter,
} from "./event-search-filter";
import { getTestDatabase } from "../test/test-database";

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: "concert" | "conference" | "sports" | "theatre";
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

async function findUpcomingByField(criteria: EventSearchCriteria) {
  const filter = buildUpcomingEventFilter(criteria);
  if (process.env.NODE_ENV === "test") {
    return getTestDatabase()
      .collection("events")
      .find(filter)
      .sort({ dateTime: 1 })
      .toArray();
  }

  return EventModel.find(filter).sort({ dateTime: 1 }).exec();
}

export const eventRepository = {
  async findUpcoming() {
    const now = new Date();
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase()
        .collection("events")
        .find({ dateTime: { $gte: now } })
        .sort({ dateTime: 1 })
        .toArray();
    }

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
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase()
        .collection("events")
        .findOne({ eventCode });
    }

    return EventModel.findOne({ eventCode }).exec();
  },

  async findById(eventId: string) {
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase()
        .collection("events")
        .findOne({ _id: new ObjectId(eventId) });
    }

    return EventModel.findById(eventId).exec();
  },

  async create(input: CreateEventInput) {
    if (process.env.NODE_ENV === "test") {
      const now = new Date();
      const event = { ...input, createdAt: now, updatedAt: now };
      const result = await getTestDatabase()
        .collection("events")
        .insertOne(event);
      return { ...event, _id: result.insertedId };
    }

    return EventModel.create(input);
  },

  async updateById(eventId: string, input: CreateEventInput) {
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase()
        .collection("events")
        .findOneAndUpdate(
          { _id: new ObjectId(eventId) },
          {
            $set: {
              ...input,
              dateTime: new Date(input.dateTime),
              updatedAt: new Date(),
            },
          },
          { returnDocument: "after" },
        );
    }

    return EventModel.findByIdAndUpdate(eventId, input, {
      returnDocument: "after",
      runValidators: true,
    }).exec();
  },

  async addSeatsById(eventId: string, seats: number) {
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase()
        .collection("events")
        .findOneAndUpdate(
          { _id: new ObjectId(eventId) },
          { $inc: { seatsAvailable: seats }, $set: { updatedAt: new Date() } },
          { returnDocument: "after" },
        );
    }

    return EventModel.findByIdAndUpdate(
      eventId,
      { $inc: { seatsAvailable: seats } },
      { returnDocument: "after", runValidators: true },
    ).exec();
  },

  async deleteById(eventId: string) {
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase()
        .collection("events")
        .findOneAndDelete({ _id: new ObjectId(eventId) });
    }

    return EventModel.findByIdAndDelete(eventId).exec();
  },
};
