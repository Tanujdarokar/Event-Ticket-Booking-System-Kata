import {
  app,
  book,
  createEvent,
  request,
  userId,
  userToken,
} from "./booking-rule-test-helpers";

describe("Rule 6: confirmed booking record", () => {
  it("stores user, event, tickets, totalPrice, bookedAt, and confirmed status", async () => {
    const event = await createEvent("BOOK-RULE-6-STORED", {
      ticketPrice: 175,
    });
    const booked = await book(event._id, { tickets: 2 });
    expect(booked.status).toBe(201);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    const booking = response.body.bookings.find(
      (record: { event: { _id: string } }) =>
        record.event?._id === event._id,
    );
    expect(booking).toEqual(
      expect.objectContaining({
        user: userId,
        event: expect.objectContaining({ _id: event._id }),
        tickets: 2,
        totalPrice: 350,
        status: "confirmed",
      }),
    );
    expect(Number.isNaN(new Date(booking.bookedAt).getTime())).toBe(false);
  });
});
