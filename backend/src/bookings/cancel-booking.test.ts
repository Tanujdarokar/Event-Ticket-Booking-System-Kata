import jwt from "jsonwebtoken";
import {
  app,
  book,
  createEvent,
  eventTemplate,
  getSeatsAvailable,
  request,
  userId,
  userToken,
} from "./booking-rule-test-helpers";

const otherUserToken = jwt.sign(
  { sub: "booking-cancel-other-user", role: "user" },
  process.env.JWT_SECRET as string,
  { expiresIn: "1h" },
);

const noExpiryOwnerToken = jwt.sign(
  { sub: userId, role: "user" },
  process.env.JWT_SECRET as string,
);

async function createBooking(eventCode: string, tickets = 2) {
  const event = await createEvent(eventCode);
  const booking = await book(event._id, { tickets });
  expect(booking.status).toBe(201);
  return { event, booking: booking.body.booking };
}

async function cancelBooking(
  bookingId: string,
  token = userToken,
) {
  return request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set("Authorization", `Bearer ${token}`);
}

async function getBooking(bookingId: string) {
  const response = await request(app)
    .get("/api/bookings/me")
    .set("Authorization", `Bearer ${userToken}`);
  expect(response.status).toBe(200);
  return response.body.bookings.find(
    (booking: { _id: string }) => booking._id === bookingId,
  );
}

describe("POST /api/bookings/:id/cancel", () => {
  it("allows the owner to cancel and returns seats to the event", async () => {
    const { event, booking } = await createBooking("CANCEL-OWNER");
    expect(await getSeatsAvailable(event._id)).toBe(
      eventTemplate.seatsAvailable - booking.tickets,
    );

    const response = await cancelBooking(booking._id);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe("cancelled");
    expect(await getSeatsAvailable(event._id)).toBe(eventTemplate.seatsAvailable);
    expect((await getBooking(booking._id)).status).toBe("cancelled");
  });

  it("rejects cancellation by another user with 403", async () => {
    const { event, booking } = await createBooking("CANCEL-NON-OWNER");

    const response = await cancelBooking(booking._id, otherUserToken);

    expect(response.status).toBe(403);
    expect(await getBooking(booking._id)).toEqual(
      expect.objectContaining({ status: "confirmed" }),
    );
    expect(await getSeatsAvailable(event._id)).toBe(
      eventTemplate.seatsAvailable - booking.tickets,
    );
  });

  it.each([
    ["after the event has started", 1],
    ["exactly at the event start time", 0],
  ])("rejects cancellation %s without returning seats", async (_case, offset) => {
    const { event, booking } = await createBooking(`CANCEL-START-${offset}`);
    const startTime = Date.parse(eventTemplate.dateTime);
    const clock = jest.spyOn(Date, "now").mockReturnValue(startTime + offset);

    const response = await (async () => {
      try {
        return await cancelBooking(booking._id, noExpiryOwnerToken);
      } finally {
        clock.mockRestore();
      }
    })();

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/event.*start|start.*event/i);
    expect(await getSeatsAvailable(event._id)).toBe(
      eventTemplate.seatsAvailable - booking.tickets,
    );
    expect((await getBooking(booking._id)).status).toBe("confirmed");
  });

  it("rejects an already-cancelled booking with 409 and does not return seats twice", async () => {
    const { event, booking } = await createBooking("CANCEL-ALREADY");
    const firstCancellation = await cancelBooking(booking._id);
    expect(firstCancellation.status).toBe(200);

    const secondCancellation = await cancelBooking(booking._id);

    expect(secondCancellation.status).toBe(409);
    expect(await getSeatsAvailable(event._id)).toBe(eventTemplate.seatsAvailable);
    expect((await getBooking(booking._id)).status).toBe("cancelled");
  });

  it("allows only one parallel cancellation to return seats", async () => {
    const { event, booking } = await createBooking("CANCEL-PARALLEL");

    const responses = await Promise.all([
      cancelBooking(booking._id),
      cancelBooking(booking._id),
    ]);

    expect(
      responses.map((response) => response.status).sort((a, b) => a - b),
    ).toEqual([200, 409]);
    expect(await getSeatsAvailable(event._id)).toBe(eventTemplate.seatsAvailable);
    expect((await getBooking(booking._id)).status).toBe("cancelled");
  });

  it("returns 404 for an unknown booking id", async () => {
    const response = await cancelBooking("000000000000000000000000");

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/booking not found/i);
  });

  it("returns 400 for an invalid booking id", async () => {
    const response = await cancelBooking("not-an-objectid");

    expect(response.status).toBe(400);
  });

  it("returns 401 when no token is provided", async () => {
    const response = await request(app).post(
      "/api/bookings/0123456789abcdef01234567/cancel",
    );

    expect(response.status).toBe(401);
  });
});
