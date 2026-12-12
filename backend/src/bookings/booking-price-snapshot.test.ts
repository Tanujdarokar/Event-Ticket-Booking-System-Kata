import {
  adminToken,
  app,
  book,
  createEvent,
  eventTemplate,
  request,
  userToken,
} from "./booking-rule-test-helpers";

describe("Rule 5: booking-time price snapshot", () => {
  it("calculates totalPrice as ticketPrice multiplied by tickets", async () => {
    const event = await createEvent("BOOK-RULE-5-PRICE", {
      ticketPrice: 250,
    });
    const booked = await book(event._id, { tickets: 2 });

    expect(booked.status).toBe(201);
    expect(booked.body.booking.totalPrice).toBe(500);
  });

  it("keeps totalPrice unchanged after an admin changes the event price", async () => {
    const event = await createEvent("BOOK-RULE-5-IMMUTABLE", {
      ticketPrice: 250,
    });
    const booked = await book(event._id, { tickets: 2 });
    expect(booked.status).toBe(201);

    const updated = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...eventTemplate,
        eventCode: event.eventCode,
        ticketPrice: 400,
      });
    expect(updated.status).toBe(200);

    const bookings = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(bookings.status).toBe(200);
    expect(bookings.body.bookings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          tickets: 2,
          totalPrice: 500,
          event: expect.objectContaining({ ticketPrice: 400 }),
        }),
      ]),
    );
  });
});
