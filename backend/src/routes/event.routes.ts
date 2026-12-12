import { Router } from "express";
import {
  createEvent,
  listUpcomingEvents,
  updateEvent,
} from "../controllers/event.controller";
import { bookEvent } from "../controllers/booking.controller";
import { authenticate, requireAdmin } from "../middleware/auth.middleware";

const eventRouter = Router();

eventRouter.post("/", authenticate, requireAdmin, createEvent);
eventRouter.get("/", authenticate, listUpcomingEvents);
eventRouter.put("/:id", authenticate, requireAdmin, updateEvent);
eventRouter.post("/:id/book", authenticate, bookEvent);

export default eventRouter;
