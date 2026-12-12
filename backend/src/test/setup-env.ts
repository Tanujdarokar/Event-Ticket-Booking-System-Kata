import dotenv from "dotenv";
import path from "node:path";

jest.useRealTimers();
dotenv.config({
  path: path.resolve(__dirname, "../../.env.test"),
  quiet: true,
});

process.env.JWT_SECRET = "test-jwt-secret";
