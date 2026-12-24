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

function keyFor(scope: string, identifier: string) {
  // Hashed so no raw addresses are stored.
  return `${scope}:${createHash("sha256").update(identifier).digest("hex")}`;
}

/**
 * Fixed-window limiter stored in MongoDB, so it holds across server instances.
 * One atomic round trip: starts a new window when the old one has expired.
 * Returns false once `limit` is exceeded.
 */
export async function hit(scope: string, identifier: string, limit: number, windowSeconds: number): Promise<boolean> {
  const { rateLimits } = await collections();
  // Expired windows are removed by a TTL index; created once, without waiting for it.
  indexReady ??= rateLimits.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 }).catch(() => (indexReady = undefined));

  const now = new Date();
  const live = { $gt: ["$expires_at", now] };
  const doc = await rateLimits.findOneAndUpdate(
    { _id: keyFor(scope, identifier) },
    [
      {
        $set: {
          count: { $cond: [live, { $add: ["$count", 1] }, 1] },
          expires_at: { $cond: [live, "$expires_at", new Date(now.getTime() + windowSeconds * 1000)] },
        },
      },
    ],
    { upsert: true, returnDocument: "after" },
  );
  return (doc?.count ?? 1) <= limit;
}

export async function reset(scope: string, identifier: string): Promise<void> {
  const { rateLimits } = await collections();
  await rateLimits.deleteOne({ _id: keyFor(scope, identifier) });
}
