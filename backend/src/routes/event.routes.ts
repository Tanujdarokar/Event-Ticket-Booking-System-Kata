import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  addEventSeats,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
} from "../controllers/event.controller";
import { bookEvent } from "../controllers/booking.controller";
import { authenticate, requireAdmin } from "../middleware/auth.middleware";

const eventRouter = Router();

eventRouter.post("/", authenticate, requireAdmin, createEvent);
eventRouter.get("/search", authenticate, searchEvents);
eventRouter.get("/", authenticate, listUpcomingEvents);
eventRouter.put("/:id", authenticate, requireAdmin, updateEvent);
eventRouter.delete("/:id", authenticate, requireAdmin, deleteEvent);
eventRouter.post("/:id/add-seats", authenticate, requireAdmin, addEventSeats);
eventRouter.post("/:id/book", authenticate, bookEvent);

export default eventRouter;
