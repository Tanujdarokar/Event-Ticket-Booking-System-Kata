import {
  connectTestDatabase,
  disconnectTestDatabase,
  getTestDatabase,
} from "./test-database";

const testMongoUri = process.env.TEST_MONGO_URI;

beforeAll(async () => {
  if (!testMongoUri) {
    throw new Error("TEST_MONGO_URI must be set to run tests");
  }
  await connectTestDatabase(testMongoUri);
});

beforeEach(async () => {
  await getTestDatabase().dropDatabase();
});

afterAll(async () => {
  await disconnectTestDatabase();
});
