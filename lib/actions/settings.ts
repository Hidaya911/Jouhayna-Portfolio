"use server";

import { requireAdmin, startSession } from "@/lib/auth/session";
import { checkPassword, savePassword, saveProfile } from "@/lib/server/admin";
import { clientAddress, hit } from "@/lib/server/rate-limit";
import { newPasswordSchema, profileSchema } from "@/lib/server/validation";
import type { ActionResult, AdminProfile } from "@/lib/types";

export type ProfileUpdate = { ok: true; profile: AdminProfile } | { ok: false; error: "invalid" };

export async function updateProfile(profile: unknown): Promise<ProfileUpdate> {
  await requireAdmin();
  const parsed = profileSchema.safeParse(profile);
  if (!parsed.success) return { ok: false, error: "invalid" };

  await saveProfile(parsed.data.name, parsed.data.email);
  return { ok: true, profile: parsed.data };
}

export type PasswordChangeError = "invalid" | "wrong-current" | "too-many";

export async function changePassword(current: unknown, next: unknown): Promise<ActionResult<PasswordChangeError>> {
  await requireAdmin();
  if (typeof current !== "string" || current.length > 128) return { ok: false, error: "invalid" };
  const parsed = newPasswordSchema.safeParse(next);
  if (!parsed.success || parsed.data === current) return { ok: false, error: "invalid" };

  const [allowed, valid] = await Promise.all([
    hit("password", await clientAddress(), 8, 15 * 60),
    checkPassword(current),
  ]);
  if (!allowed) return { ok: false, error: "too-many" };
  if (!valid) return { ok: false, error: "wrong-current" };

  await savePassword(parsed.data);
  // Other devices are signed out by the change; keep this one signed in.
  await startSession();
  return { ok: true };
}
