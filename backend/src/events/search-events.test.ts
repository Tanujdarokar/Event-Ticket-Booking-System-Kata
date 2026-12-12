import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../app";

const adminToken = jwt.sign(
  { sub: "event-search-admin", role: "admin" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const eventTemplate = {
  venue: "Search Test Hall",
  category: "concert",
  dateTime: "2099-06-20T18:30:00.000Z",
  ticketPrice: 100,
  seatsAvailable: 10,
};

async function createEvent(
  eventCode: string,
  name: string,
  dateTime = eventTemplate.dateTime,
  venue = eventTemplate.venue,
  category = eventTemplate.category,
) {
  const response = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ ...eventTemplate, eventCode, name, dateTime, venue, category });

  expect(response.status).toBe(201);
  return response.body.event;
}

describe("GET /api/events/search: name filter", () => {
  it("matches partial names case-insensitively, excludes past events, and sorts by date", async () => {
    await createEvent(
      "SEARCH-NAME-LATER",
      "Crimson Lights Concert",
      "2099-06-20T18:30:00.000Z",
    );
    await createEvent(
      "SEARCH-NAME-SOONER",
      "The Crimson Night",
      "2099-06-15T18:30:00.000Z",
    );
    await createEvent(
      "SEARCH-NAME-PAST",
      "Crimson Memories",
      "2020-01-01T18:30:00.000Z",
    );
    await createEvent("SEARCH-NAME-OTHER", "Azure Skies");

    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "cRiMsOn" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-NAME-SOONER", "SEARCH-NAME-LATER"]);
  });

  it("treats regex metacharacters in a name as literal search text", async () => {
    await createEvent(
      "SEARCH-NAME-METACHAR",
      "The .* Magic (Show)",
    );
    await createEvent("SEARCH-NAME-OTHER-METACHAR", "The Amazing Magic Show");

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
    await createEvent(
      "SEARCH-VENUE-LATER",
      "Later Event",
      "2099-06-20T18:30:00.000Z",
      "Grand Stage Hall",
    );
    await createEvent(
      "SEARCH-VENUE-SOONER",
      "Sooner Event",
      "2099-06-15T18:30:00.000Z",
      "The GRAND Arena",
    );
    await createEvent(
      "SEARCH-VENUE-PAST",
      "Past Event",
      "2020-01-01T18:30:00.000Z",
      "Grand Old Hall",
    );
    await createEvent(
      "SEARCH-VENUE-OTHER",
      "Other Venue Event",
      eventTemplate.dateTime,
      "Azure Theatre",
    );

    const response = await request(app)
      .get("/api/events/search")
      .query({ venue: "gRaNd" })
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { eventCode: string }) => event.eventCode))
      .toEqual(["SEARCH-VENUE-SOONER", "SEARCH-VENUE-LATER"]);
  });

  it("treats regex metacharacters in a venue as literal search text", async () => {
    await createEvent(
      "SEARCH-VENUE-METACHAR",
      "Literal Venue Event",
      eventTemplate.dateTime,
      "The .* (Opera) Hall",
    );
    await createEvent(
      "SEARCH-VENUE-OTHER-METACHAR",
      "Other Venue Event",
      eventTemplate.dateTime,
      "The Amazing Opera Hall",
    );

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
    await createEvent(
      "SEARCH-CATEGORY-LATER",
      "Later Concert",
      "2099-06-20T18:30:00.000Z",
    );
    await createEvent(
      "SEARCH-CATEGORY-SOONER",
      "Sooner Concert",
      "2099-06-15T18:30:00.000Z",
    );
    await createEvent(
      "SEARCH-CATEGORY-OTHER",
      "Theatre Event",
      eventTemplate.dateTime,
      eventTemplate.venue,
      "theatre",
    );
    await createEvent(
      "SEARCH-CATEGORY-PAST",
      "Past Concert",
      "2020-01-01T18:30:00.000Z",
    );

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
