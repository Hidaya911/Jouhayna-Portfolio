"use server";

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
  if (!(await hit("login", address, MAX_ATTEMPTS, WINDOW_SECONDS))) return { ok: false, error: "too-many" };

  if (!(await checkCredentials(email, password))) return { ok: false, error: "invalid" };

  await reset("login", address);
  await startSession();
  return { ok: true };
}

export async function signOut(): Promise<void> {
  await endSession();
}
