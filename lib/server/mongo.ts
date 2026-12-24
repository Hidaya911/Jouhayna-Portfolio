/**
 * The single MongoDB client for this server process. Kept free of
 * `server-only` so `instrumentation.ts` can open it when the server starts.
 */
import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & { _mongoClient?: Promise<MongoClient> };

export function getClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return Promise.reject(new Error("Missing environment variable MONGODB_URI. See .env.example."));

  globalForMongo._mongoClient ??= new MongoClient(uri, {
    serverSelectionTimeoutMS: 15_000,
    // Keep a couple of ready connections so a request rarely waits for a new one.
    minPoolSize: 3,
    maxIdleTimeMS: 10 * 60_000,
  })
    .connect()
    .catch((error) => {
      globalForMongo._mongoClient = undefined;
      throw error;
    });
  return globalForMongo._mongoClient;
}

/**
 * Opens the connection and a few pooled connections up front. Each new
 * connection to a distant cluster costs seconds (TLS + authentication), so
 * paying it at startup keeps the first visitors from waiting.
 */
export async function warmUp(): Promise<void> {
  const client = await getClient();
  const db = client.db();
  await Promise.all([1, 2, 3].map(() => db.command({ ping: 1 })));
}
