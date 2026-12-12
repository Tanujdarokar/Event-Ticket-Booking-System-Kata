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
) {
  const response = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ ...eventTemplate, eventCode, name, dateTime });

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
