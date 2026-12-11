import { execFileSync } from "node:child_process";
import path from "node:path";

const testMongoUri = process.env.TEST_MONGO_URI;
const helperPath = path.resolve(__dirname, "mongo-test-helper.cjs");

function runMongoHelper(action: "ping" | "drop"): void {
  if (!testMongoUri) {
    throw new Error("TEST_MONGO_URI must be set to run tests");
  }

  execFileSync(process.execPath, [helperPath, testMongoUri, action], {
    stdio: "inherit",
  });
}

beforeAll(() => {
  runMongoHelper("ping");
});

beforeEach(() => {
  runMongoHelper("drop");
});
