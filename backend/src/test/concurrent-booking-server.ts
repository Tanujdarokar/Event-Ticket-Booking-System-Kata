import mongoose from "mongoose";
import app from "../app";

async function start(): Promise<void> {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI must be set to start the concurrency test server");
  }

  await mongoose.connect(mongoUri);
  const server = app.listen(0, "127.0.0.1", () => {
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Unable to determine concurrency test server address");
    }

    process.stdout.write(`CONCURRENT_SERVER_READY:${address.port}\n`);
  });

  const shutdown = () => {
    server.close(() => {
      void mongoose.disconnect().then(
        () => process.exit(0),
        (error: unknown) => {
          console.error(error);
          process.exit(1);
        },
      );
    });
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}

start().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
