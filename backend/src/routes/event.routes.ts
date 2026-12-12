import { Router } from "express";
import { createEvent, listUpcomingEvents } from "../controllers/event.controller";
import { bookEvent } from "../controllers/booking.controller";
import { authenticate, requireAdmin } from "../middleware/auth.middleware";

const eventRouter = Router();

eventRouter.post("/", authenticate, requireAdmin, createEvent);
eventRouter.get("/", authenticate, listUpcomingEvents);
eventRouter.post("/:id/book", authenticate, bookEvent);

export default eventRouter;
