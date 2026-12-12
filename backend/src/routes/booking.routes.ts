import { Router } from "express";
import { listMyBookings } from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth.middleware";

const bookingRouter = Router();

bookingRouter.get("/me", authenticate, listMyBookings);

export default bookingRouter;
