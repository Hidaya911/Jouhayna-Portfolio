"use server";

import { after } from "next/server";
import { endSession, startSession } from "@/lib/auth/session";
import { checkCredentials } from "@/lib/server/admin";
import { clientAddress, hit, reset } from "@/lib/server/rate-limit";
import type { ActionResult } from "@/lib/types";

export type SignInError = "invalid" | "too-many";

const MAX_ATTEMPTS = 8;
const WINDOW_SECONDS = 15 * 60;

export async function signIn(email: unknown, password: unknown): Promise<ActionResult<SignInError>> {
  if (typeof email !== "string" || typeof password !== "string" || email.length > 254 || password.length > 128) {
    return { ok: false, error: "invalid" };
  }

  const address = await clientAddress();
  // Count the attempt and check the password at the same time. Over the limit,
  // the answer is "too many" whatever the password, so nothing is revealed.
  const [allowed, valid] = await Promise.all([
    hit("login", address, MAX_ATTEMPTS, WINDOW_SECONDS),
    checkCredentials(email, password),
  ]);
  if (!allowed) return { ok: false, error: "too-many" };
  if (!valid) return { ok: false, error: "invalid" };

  await startSession();
  // Clearing the failed attempts need not delay the response.
  after(() => reset("login", address));
  return { ok: true };
}

export async function signOut(): Promise<void> {
  await endSession();
}
