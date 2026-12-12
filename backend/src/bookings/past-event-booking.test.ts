import {
  book,
  createEvent,
  getSeatsAvailable,
} from "./booking-rule-test-helpers";

describe("Rule 4: past events", () => {
  it("rejects a past event booking and leaves seats unchanged", async () => {
    const event = await createEvent("BOOK-RULE-4-PAST", {
      dateTime: new Date(Date.now() - 60_000).toISOString(),
      seatsAvailable: 4,
    });

    const response = await book(event._id, { tickets: 1 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/past event/i);
    expect(await getSeatsAvailable(event._id)).toBe(4);
  });
});
