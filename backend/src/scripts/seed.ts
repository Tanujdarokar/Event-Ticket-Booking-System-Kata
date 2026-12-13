import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { EventModel } from "../models/event.model";
import { UserModel } from "../models/user.model";

dotenv.config();

interface SeedEvent {
  eventCode: string;
  name: string;
  venue: string;
  category: "concert" | "conference" | "sports" | "theatre";
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

function dateRelativeToNow(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(19, 0, 0, 0);
  return date;
}

const demoEvents: SeedEvent[] = [
  {
    eventCode: "DEMO-CONCERT-001",
    name: "Live at the Riverside",
    venue: "Riverside Arena",
    category: "concert",
    dateTime: dateRelativeToNow(7),
    ticketPrice: 120,
    seatsAvailable: 120,
  },
  {
    eventCode: "DEMO-CONFERENCE-001",
    name: "Future Tech Summit",
    venue: "Innovation Centre",
    category: "conference",
    dateTime: dateRelativeToNow(14),
    ticketPrice: 299,
    seatsAvailable: 80,
  },
  {
    eventCode: "DEMO-SPORTS-001",
    name: "City Championship",
    venue: "Central Stadium",
    category: "sports",
    dateTime: dateRelativeToNow(21),
    ticketPrice: 55,
    seatsAvailable: 500,
  },
  {
    eventCode: "DEMO-THEATRE-001",
    name: "An Evening on Stage",
    venue: "Grand Theatre",
    category: "theatre",
    dateTime: dateRelativeToNow(28),
    ticketPrice: 85,
    seatsAvailable: 60,
  },
  {
    eventCode: "DEMO-SOLD-OUT-001",
    name: "Acoustic Night (Sold Out)",
    venue: "Riverside Arena",
    category: "concert",
    dateTime: dateRelativeToNow(35),
    ticketPrice: 75,
    seatsAvailable: 0,
  },
  {
    eventCode: "DEMO-PAST-001",
    name: "Opening Night (Past Event)",
    venue: "Grand Theatre",
    category: "theatre",
    dateTime: dateRelativeToNow(-7),
    ticketPrice: 45,
    seatsAvailable: 100,
  },
];

async function upsertUser(
  name: string,
  email: string,
  password: string,
  role: "admin" | "user",
): Promise<boolean> {
  const hashedPassword = await bcrypt.hash(password, 12);
  const result = await UserModel.updateOne(
    { email },
    { $set: { name, email, password: hashedPassword, role } },
    { upsert: true },
  ).exec();

  return result.upsertedCount > 0;
}

async function upsertEvent(event: SeedEvent): Promise<boolean> {
  const now = new Date();
  const result = await EventModel.collection.updateOne(
    { eventCode: event.eventCode },
    {
      $setOnInsert: {
        ...event,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true },
  );

  return result.upsertedCount > 0;
}

async function seed(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed when NODE_ENV is production");
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI must be set; TEST_MONGO_URI is not used");
  }

  const adminEmail = (
    process.env.SEED_ADMIN_EMAIL ?? "admin@example.com"
  ).trim().toLowerCase();
  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new Error("SEED_ADMIN_EMAIL must be a valid email address");
  }
  if (adminPassword.length < 8) {
    throw new Error("SEED_ADMIN_PASSWORD must be at least 8 characters");
  }

  await mongoose.connect(mongoUri);
  try {
    const adminCreated = await upsertUser(
      "Demo Admin",
      adminEmail,
      adminPassword,
      "admin",
    );
    const userCreated = await upsertUser(
      "Demo User",
      "user@example.com",
      "User@12345",
      "user",
    );

    let eventsCreated = 0;
    for (const event of demoEvents) {
      if (await upsertEvent(event)) eventsCreated += 1;
    }

    console.log("Development seed complete:");
    console.log(
      `- Admin user: ${adminCreated ? "created" : "updated"} (${adminEmail})`,
    );
    console.log(
      `- Normal user: ${userCreated ? "created" : "updated"} (user@example.com)`,
    );
    console.log(
      `- Demo events: ${eventsCreated} created, ${demoEvents.length - eventsCreated} already present (6 total)`,
    );
    console.log(`- Admin login email: ${adminEmail}`);
    console.log("- Normal user login email: user@example.com");
    console.log(
      "- Existing events are left unchanged to preserve seat counts and bookings.",
    );
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  const mongoUri = process.env.MONGO_URI;
  const safeMessage = mongoUri
    ? message.replace(mongoUri, "<MONGO_URI>")
    : message;
  console.error(`Seed failed: ${safeMessage}`);
  process.exitCode = 1;
});
