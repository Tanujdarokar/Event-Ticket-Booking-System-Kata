import express from "express";
import authRouter from "./routes/auth.routes";
import eventRouter from "./routes/event.routes";
import bookingRouter from "./routes/booking.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

const app = express();

app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/bookings", bookingRouter);

app.get("/api/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
