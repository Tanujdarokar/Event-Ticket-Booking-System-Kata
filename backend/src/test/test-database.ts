import * as os from "node:os";
import { MongoClient, type Db } from "mongodb";

let client: MongoClient | undefined;

export async function connectTestDatabase(uri: string): Promise<void> {
  // Jest's VM cannot resolve the driver's default dynamic import of `os`.
  const nextClient = new MongoClient(uri, { runtimeAdapters: { os } });
  await nextClient.connect();
  client = nextClient;
}

export function getTestDatabase(): Db {
  if (!client) {
    throw new Error("Test database is not connected");
  }
  return client.db();
}

export async function disconnectTestDatabase(): Promise<void> {
  if (!client) return;
  await client.close();
  client = undefined;
}
