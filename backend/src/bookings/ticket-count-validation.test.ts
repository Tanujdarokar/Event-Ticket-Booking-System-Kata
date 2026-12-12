import {
  book,
  createEvent,
  eventTemplate,
  getSeatsAvailable,
} from "./booking-rule-test-helpers";

describe("Rule 2: ticket count validation", () => {
  it.each([
    ["zero", { tickets: 0 }],
    ["negative one", { tickets: -1 }],
    ["a fraction", { tickets: 1.5 }],
    ["a non-numeric string", { tickets: "abc" }],
    ["null", { tickets: null }],
    ["a missing value", {}],
  ])("rejects %s and leaves the event's seats unchanged", async (_input, body) => {
    const event = await createEvent("BOOK-RULE-2");

    const response = await book(event._id, body);

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/tickets must be a whole number/i);
    expect(await getSeatsAvailable(event._id)).toBe(eventTemplate.seatsAvailable);
  });
});
