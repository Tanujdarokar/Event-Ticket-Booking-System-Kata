import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app";

dotenv.config();

const port = Number(process.env.PORT ?? 3000);
const mongoUri = process.env.MONGO_URI;

async function startServer(): Promise<void> {
  if (!mongoUri) {
    throw new Error("MONGO_URI must be set to start the server");
  }

  await mongoose.connect(mongoUri);
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Failed to start server: ${message}`);
  process.exitCode = 1;
});
