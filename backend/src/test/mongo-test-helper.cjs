const { MongoClient, ObjectId } = require("mongodb");

async function main() {
  const [uri, action, payloadJson] = process.argv.slice(2);

  if (!uri || !["ping", "drop", "find", "create", "find-event", "create-event", "update-event", "delete-event", "add-event-seats", "has-confirmed-bookings", "find-upcoming-events", "search-upcoming-events-by-field", "find-event-by-id", "find-booking-by-id", "cancel-booking", "book-event", "find-my-bookings"].includes(action)) {
    throw new Error("Expected a MongoDB URI and a valid action");
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();

    if (action === "ping") {
      await client.db().command({ ping: 1 });
      return;
    }

    if (action === "drop") {
      await client.db().dropDatabase();
      return;
    }

    const users = client.db().collection("users");

    if (action === "find") {
      const payload = JSON.parse(payloadJson);
      const user = await users.findOne({ email: payload.email });
      process.stdout.write(JSON.stringify(user));
      return;
    }

    if (action === "create") {
      const payload = JSON.parse(payloadJson);
      await users.insertOne(payload);
      return;
    }

    const events = client.db().collection("events");

    if (action === "find-upcoming-events") {
      const upcomingEvents = await events
        .find({ dateTime: { $gte: new Date() } })
        .sort({ dateTime: 1 })
        .toArray();
      process.stdout.write(JSON.stringify(upcomingEvents));
      return;
    }

    if (action === "search-upcoming-events-by-field") {
      const payload = JSON.parse(payloadJson);
      if (
        payload.field !== "name" &&
        payload.field !== "venue" &&
        payload.field !== "category"
      ) {
        throw new Error("Invalid event search field");
      }

      const condition = payload.field === "category"
        ? payload.value
        : { $regex: payload.value, $options: "i" };
      const eventsByField = await events
        .find({
          dateTime: { $gte: new Date() },
          [payload.field]: condition,
        })
        .sort({ dateTime: 1 })
        .toArray();
      process.stdout.write(JSON.stringify(eventsByField));
      return;
    }

    if (action === "find-event") {
      const payload = JSON.parse(payloadJson);
      const event = await events.findOne({ eventCode: payload.eventCode });
      process.stdout.write(JSON.stringify(event));
      return;
    }

    if (action === "find-event-by-id") {
      const payload = JSON.parse(payloadJson);
      const event = await events.findOne({ _id: new ObjectId(payload.eventId) });
      process.stdout.write(JSON.stringify(event));
      return;
    }

    if (action === "find-my-bookings") {
      const payload = JSON.parse(payloadJson);
      const bookings = await client.db().collection("bookings")
        .find({ user: payload.userId })
        .toArray();

      const eventIds = bookings
        .map((booking) => {
          try {
            return new ObjectId(booking.event);
          } catch {
            return null;
          }
        })
        .filter(Boolean);

      const eventRecords = await events
        .find({ _id: { $in: eventIds } })
        .toArray();
      const eventsById = new Map(
        eventRecords.map((event) => [String(event._id), event]),
      );

      const enriched = bookings.map((booking) => ({
        ...booking,
        event: eventsById.get(String(booking.event)) ?? null,
      }));
      process.stdout.write(JSON.stringify(enriched));
      return;
    }

    if (action === "find-booking-by-id") {
      const payload = JSON.parse(payloadJson);
      const booking = await client.db().collection("bookings").findOne({
        _id: new ObjectId(payload.bookingId),
      });
      process.stdout.write(JSON.stringify(booking));
      return;
    }

    if (action === "has-confirmed-bookings") {
      const payload = JSON.parse(payloadJson);
      const booking = await client.db().collection("bookings").findOne({
        event: payload.eventId,
        status: "confirmed",
      });
      process.stdout.write(JSON.stringify(Boolean(booking)));
      return;
    }

    if (action === "create-event") {
      const payload = JSON.parse(payloadJson);
      await events.insertOne({
        ...payload,
        dateTime: new Date(payload.dateTime),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return;
    }

    if (action === "update-event") {
      const payload = JSON.parse(payloadJson);
      const event = await events.findOneAndUpdate(
        { _id: new ObjectId(payload.eventId) },
        {
          $set: {
            ...payload.event,
            dateTime: new Date(payload.event.dateTime),
            updatedAt: new Date(),
          },
        },
        { returnDocument: "after" },
      );
      process.stdout.write(JSON.stringify(event));
      return;
    }

    if (action === "delete-event") {
      const payload = JSON.parse(payloadJson);
      const event = await events.findOneAndDelete({
        _id: new ObjectId(payload.eventId),
      });
      process.stdout.write(JSON.stringify(event));
      return;
    }

    if (action === "add-event-seats") {
      const payload = JSON.parse(payloadJson);
      const event = await events.findOneAndUpdate(
        { _id: new ObjectId(payload.eventId) },
        { $inc: { seatsAvailable: payload.seats }, $set: { updatedAt: new Date() } },
        { returnDocument: "after" },
      );
      process.stdout.write(JSON.stringify(event));
      return;
    }

    if (action === "cancel-booking") {
      const payload = JSON.parse(payloadJson);
      const bookings = client.db().collection("bookings");
      const booking = await bookings.findOneAndUpdate(
        {
          _id: new ObjectId(payload.bookingId),
          user: payload.userId,
          status: "confirmed",
        },
        { $set: { status: "cancelled", updatedAt: new Date() } },
        { returnDocument: "after" },
      );

      if (!booking) {
        process.stdout.write("null");
        return;
      }

      const seatReturn = await events.updateOne(
        { _id: new ObjectId(booking.event) },
        {
          $inc: { seatsAvailable: booking.tickets },
          $set: { updatedAt: new Date() },
        },
      );
      if (seatReturn.matchedCount !== 1) {
        throw new Error("Failed to return seats for the cancelled booking");
      }

      process.stdout.write(JSON.stringify(booking));
      return;
    }

    if (action === "book-event") {
      const payload = JSON.parse(payloadJson);
      const event = await events.findOneAndUpdate(
        {
          _id: new ObjectId(payload.eventId),
          seatsAvailable: { $gte: payload.tickets },
          dateTime: { $gt: new Date() },
        },
        { $inc: { seatsAvailable: -payload.tickets } },
        { returnDocument: "after" },
      );

      if (!event) {
        process.stdout.write(JSON.stringify({ insufficientSeats: true }));
        return;
      }

      const booking = {
        user: payload.userId,
        event: String(event._id),
        tickets: payload.tickets,
        totalPrice: event.ticketPrice * payload.tickets,
        status: "confirmed",
        bookedAt: new Date(),
      };
      const result = await client.db().collection("bookings").insertOne(booking);
      process.stdout.write(JSON.stringify({ ...booking, _id: String(result.insertedId) }));
    }
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
