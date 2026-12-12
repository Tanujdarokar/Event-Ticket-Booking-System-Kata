import {
  book,
  createEvent,
  getSeatsAvailable,
} from "./booking-rule-test-helpers";

describe("Rule 3: available seat limits", () => {
  it("rejects booking more tickets than available and leaves seats unchanged", async () => {
    const event = await createEvent("BOOK-RULE-3-OVER", {
      seatsAvailable: 3,
    });

    const response = await book(event._id, { tickets: 4 });

    expect(response.status).toBe(400);
    expect(await getSeatsAvailable(event._id)).toBe(3);
  });

  it("allows booking exactly the remaining seats and leaves zero", async () => {
    const event = await createEvent("BOOK-RULE-3-EXACT", {
      seatsAvailable: 5,
    });
    const firstBooking = await book(event._id, { tickets: 2 });
    expect(firstBooking.status).toBe(201);

    const finalBooking = await book(event._id, { tickets: 3 });

    expect(finalBooking.status).toBe(201);
    expect(await getSeatsAvailable(event._id)).toBe(0);
  });
});
