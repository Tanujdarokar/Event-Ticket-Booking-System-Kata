import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";
import { getTestDatabase } from "../test/test-database";

const adminToken = jwt.sign(
  { sub: "event-search-admin", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const eventTemplate = {
  venue: "Search Test Hall",
  category: "concert" as const,
  dateTime: "2099-06-20T18:30:00.000Z",
  ticketPrice: 100,
  seatsAvailable: 10,
};

type SearchTestEvent = {
  eventCode: string;
  name: string;
  dateTime?: string;
  venue?: string;
  category?: "concert" | "conference" | "sports" | "theatre";
};

async function createEvents(events: SearchTestEvent[]) {
  const now = new Date();
  await getTestDatabase()
    .collection("events")
    .insertMany(
      events.map((event) => ({
        ...eventTemplate,
        ...event,
        dateTime: new Date(event.dateTime ?? eventTemplate.dateTime),
        createdAt: now,
        updatedAt: now,
      })),
    );
}

describe("GET /api/events/search: name filter", () => {
  it("matches partial names case-insensitively, excludes past events, and sorts by date", async () => {
    await createEvents([
      {
        eventCode: "SEARCH-NAME-LATER",
        name: "Crimson Lights Concert",
        dateTime: "2099-06-20T18:30:00.000Z",
      },
      {
        eventCode: "SEARCH-NAME-SOONER",
        name: "The Crimson Night",
        dateTime: "2099-06-15T18:30:00.000Z",
      },
      {
        eventCode: "SEARCH-NAME-PAST",
        name: "Crimson Memories",
        dateTime: "2020-01-01T18:30:00.000Z",
      },
      { eventCode: "SEARCH-NAME-OTHER", name: "Azure Skies" },
    ]);

    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "cRiMsOn" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-NAME-SOONER", "SEARCH-NAME-LATER"]);
  });

  it("treats regex metacharacters in a name as literal search text", async () => {
    await createEvents([
      { eventCode: "SEARCH-NAME-METACHAR", name: "The .* Magic (Show)" },
      {
        eventCode: "SEARCH-NAME-OTHER-METACHAR",
        name: "The Amazing Magic Show",
      },
    ]);

    const wildcardText = await request(app)
      .get("/api/events/search")
      .query({ name: ".*" })
      .set("Authorization", `Bearer ${adminToken}`);
    const openingParenthesis = await request(app)
      .get("/api/events/search")
      .query({ name: "(" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(wildcardText.status).toBe(200);
    expect(wildcardText.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-NAME-METACHAR"]);
    expect(openingParenthesis.status).toBe(200);
    expect(openingParenthesis.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-NAME-METACHAR"]);
  });

  it("rejects object-shaped name query values with 400", async () => {
    const response = await request(app)
      .get("/api/events/search?name%5B%24ne%5D=null")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
  });

  it("rejects an array-valued name query with 400", async () => {
    const response = await request(app)
      .get("/api/events/search?name=Crimson&name=Azure")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
  });
});

describe("GET /api/events/search: venue filter", () => {
  it("matches partial venues case-insensitively, excludes past events, and sorts by date", async () => {
    await createEvents([
      {
        eventCode: "SEARCH-VENUE-LATER",
        name: "Later Event",
        dateTime: "2099-06-20T18:30:00.000Z",
        venue: "Grand Stage Hall",
      },
      {
        eventCode: "SEARCH-VENUE-SOONER",
        name: "Sooner Event",
        dateTime: "2099-06-15T18:30:00.000Z",
        venue: "The GRAND Arena",
      },
      {
        eventCode: "SEARCH-VENUE-PAST",
        name: "Past Event",
        dateTime: "2020-01-01T18:30:00.000Z",
        venue: "Grand Old Hall",
      },
      {
        eventCode: "SEARCH-VENUE-OTHER",
        name: "Other Venue Event",
        dateTime: eventTemplate.dateTime,
        venue: "Azure Theatre",
      },
    ]);

    const response = await request(app)
      .get("/api/events/search")
      .query({ venue: "gRaNd" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-VENUE-SOONER", "SEARCH-VENUE-LATER"]);
  });

  it("treats regex metacharacters in a venue as literal search text", async () => {
    await createEvents([
      {
        eventCode: "SEARCH-VENUE-METACHAR",
        name: "Literal Venue Event",
        venue: "The .* (Opera) Hall",
      },
      {
        eventCode: "SEARCH-VENUE-OTHER-METACHAR",
        name: "Other Venue Event",
        venue: "The Amazing Opera Hall",
      },
    ]);

    const wildcardText = await request(app)
      .get("/api/events/search")
      .query({ venue: ".*" })
      .set("Authorization", `Bearer ${adminToken}`);
    const openingParenthesis = await request(app)
      .get("/api/events/search")
      .query({ venue: "(" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(wildcardText.status).toBe(200);
    expect(wildcardText.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-VENUE-METACHAR"]);
    expect(openingParenthesis.status).toBe(200);
    expect(openingParenthesis.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-VENUE-METACHAR"]);
  });

  it("rejects object-shaped venue query values with 400", async () => {
    const response = await request(app)
      .get("/api/events/search?venue%5B%24ne%5D=x")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
  });

  it("rejects an array-valued venue query with 400", async () => {
    const response = await request(app)
      .get("/api/events/search?venue=Grand&venue=Stage")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
  });
});

describe("GET /api/events/search: category filter", () => {
  it("matches the exact category, excludes past events, and sorts by date", async () => {
    await createEvents([
      {
        eventCode: "SEARCH-CATEGORY-LATER",
        name: "Later Concert",
        dateTime: "2099-06-20T18:30:00.000Z",
      },
      {
        eventCode: "SEARCH-CATEGORY-SOONER",
        name: "Sooner Concert",
        dateTime: "2099-06-15T18:30:00.000Z",
      },
      {
        eventCode: "SEARCH-CATEGORY-OTHER",
        name: "Theatre Event",
        category: "theatre",
      },
      {
        eventCode: "SEARCH-CATEGORY-PAST",
        name: "Past Concert",
        dateTime: "2020-01-01T18:30:00.000Z",
      },
    ]);

    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "concert" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-CATEGORY-SOONER", "SEARCH-CATEGORY-LATER"]);
  });

  it.each(["opera", "Concert"])(
    "rejects unsupported category %s with 400",
    async (category) => {
      const response = await request(app)
        .get("/api/events/search")
        .query({ category })
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
    },
  );
});
