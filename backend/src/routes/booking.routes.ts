import { Router } from "express";
import {
  cancelBooking,
  listMyBookings,
} from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth.middleware";

const bookingRouter = Router();

bookingRouter.get("/me", authenticate, listMyBookings);
bookingRouter.post("/:id/cancel", authenticate, cancelBooking);

export default bookingRouter;
