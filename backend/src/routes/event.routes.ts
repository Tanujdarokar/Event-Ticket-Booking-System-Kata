import { Router } from "express";
import { createEvent } from "../controllers/event.controller";
import { authenticate, requireAdmin } from "../middleware/auth.middleware";

const eventRouter = Router();

eventRouter.post("/", authenticate, requireAdmin, createEvent);

export default eventRouter;
