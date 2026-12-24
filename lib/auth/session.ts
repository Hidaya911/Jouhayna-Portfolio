import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { collections } from "@/lib/server/db";
import type { AdminProfile } from "@/lib/types";
import {
  expiredCookieOptions,
  SESSION_COOKIE,
  SESSION_EXPIRED_PATH,
  sessionCookieOptions,
  signSession,
  verifySessionToken,
} from "./jwt";

export const ADMIN_ID = 1;

export async function startSession(): Promise<void> {
  const token = await signSession(String(ADMIN_ID));
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
}

export async function endSession(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, "", expiredCookieOptions);
}

type AdminRecord = AdminProfile & { changedAt: number };

/**
 * The admin record, kept in memory for a minute so each page and action does
 * not wait a database round trip just to check the session. Changes made here
 * (profile, password) clear it at once.
 */
const RECORD_TTL_MS = 60_000;
let record: { value: AdminRecord | null; expires: number } | undefined;

async function adminRecord(): Promise<AdminRecord | null> {
  if (record && record.expires > Date.now()) return record.value;
  const { admin } = await collections();
  const doc = await admin.findOne({ _id: ADMIN_ID }, { projection: { full_name: 1, email: 1, password_changed_at: 1 } });
  const value = doc && {
    name: doc.full_name,
    email: doc.email,
    changedAt: doc.password_changed_at ? Math.floor(doc.password_changed_at.getTime() / 1000) : 0,
  };
  record = { value, expires: Date.now() + RECORD_TTL_MS };
  return value;
}

/** Call after changing the admin record, so the next check reads it again. */
export function forgetAdminRecord() {
  record = undefined;
}

/**
 * The Data Access Layer check: a valid token is not enough on its own,
 * the admin must still exist and the token must predate no password change.
 * Cached for the duration of one request.
 */
export const getAdmin = cache(async (): Promise<AdminProfile | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);
  if (!session || session.sub !== String(ADMIN_ID)) return null;

  const doc = await adminRecord();
  if (!doc || session.iat < doc.changedAt) return null;
  return { name: doc.name, email: doc.email };
});

/** For pages and actions that only the admin may use. */
export async function requireAdmin(): Promise<AdminProfile> {
  const admin = await getAdmin();
  if (!admin) redirect(SESSION_EXPIRED_PATH);
  return admin;
}
