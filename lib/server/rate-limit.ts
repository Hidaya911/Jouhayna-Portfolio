import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { collections } from "./db";

let indexReady: Promise<unknown> | undefined;

/** Best-effort client address. Behind a hosting proxy this is the first forwarded hop. */
export async function clientAddress(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/**
 * Fixed-window limiter stored in MongoDB, so it holds across server instances.
 * Keys are hashed so no raw addresses are stored. Returns false once `limit` is exceeded.
 */
export async function hit(scope: string, identifier: string, limit: number, windowSeconds: number): Promise<boolean> {
  const { rateLimits } = await collections();
  indexReady ??= rateLimits.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
  await indexReady;

  const key = `${scope}:${createHash("sha256").update(identifier).digest("hex")}`;
  const now = new Date();

  const current = await rateLimits.findOneAndUpdate(
    { _id: key, expires_at: { $gt: now } },
    { $inc: { count: 1 } },
    { returnDocument: "after" },
  );
  if (current) return current.count <= limit;

  await rateLimits.updateOne(
    { _id: key },
    { $set: { count: 1, expires_at: new Date(now.getTime() + windowSeconds * 1000) } },
    { upsert: true },
  );
  return true;
}

export async function reset(scope: string, identifier: string): Promise<void> {
  const { rateLimits } = await collections();
  await rateLimits.deleteOne({ _id: `${scope}:${createHash("sha256").update(identifier).digest("hex")}` });
}
