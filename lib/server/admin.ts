import "server-only";
import { ADMIN_ID, forgetAdminRecord } from "@/lib/auth/session";
import { collections } from "./db";
import { getDummyHash, hashPassword, verifyPassword } from "./password";

/** True when the email and password match the admin account. Takes the same time either way. */
export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const { admin } = await collections();
  const doc = await admin.findOne({ _id: ADMIN_ID });
  const emailMatches = !!doc && doc.email.trim().toLowerCase() === email.trim().toLowerCase();
  const passwordMatches = await verifyPassword(password, doc?.password_hash ?? (await getDummyHash()));
  return emailMatches && passwordMatches;
}

export async function checkPassword(password: string): Promise<boolean> {
  const { admin } = await collections();
  const doc = await admin.findOne({ _id: ADMIN_ID }, { projection: { password_hash: 1 } });
  return !!doc && verifyPassword(password, doc.password_hash);
}

export async function saveProfile(name: string, email: string): Promise<void> {
  const { admin } = await collections();
  await admin.updateOne({ _id: ADMIN_ID }, { $set: { full_name: name, email } });
  forgetAdminRecord();
}

/** Stores the new password and invalidates every session issued before now. */
export async function savePassword(password: string): Promise<void> {
  const { admin } = await collections();
  const password_hash = await hashPassword(password);
  // Whole seconds, to compare with the token's `iat`; the new session is signed right after.
  const changedAt = new Date(Math.floor(Date.now() / 1000) * 1000);
  await admin.updateOne({ _id: ADMIN_ID }, { $set: { password_hash, password_changed_at: changedAt } });
  forgetAdminRecord();
}
