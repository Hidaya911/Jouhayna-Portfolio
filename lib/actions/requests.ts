"use server";

import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth/session";
import {
  acceptRequest as accept,
  deleteRequest as remove,
  getRequest,
  markContacted as contacted,
  rejectRequest as reject,
} from "@/lib/server/bookings";
import { objectIdSchema, slotSchema } from "@/lib/server/validation";
import { clinicDateTime } from "@/lib/time";
import type { BookingRequest } from "@/lib/types";

/** Admin only. Each action re-checks the session; the page being protected is not enough. */

export type RequestUpdate = { ok: true; request: BookingRequest } | { ok: false; error: "invalid" | "not-found" };

function parseId(id: unknown): ObjectId | null {
  const parsed = objectIdSchema.safeParse(id);
  return parsed.success ? new ObjectId(parsed.data) : null;
}

async function refreshed(id: ObjectId, found: boolean): Promise<RequestUpdate> {
  const request = found ? await getRequest(id) : null;
  return request ? { ok: true, request } : { ok: false, error: "not-found" };
}

export async function markContacted(id: unknown): Promise<RequestUpdate> {
  await requireAdmin();
  const _id = parseId(id);
  if (!_id) return { ok: false, error: "invalid" };
  return refreshed(_id, await contacted(_id));
}

export async function acceptRequest(id: unknown, slot: unknown): Promise<RequestUpdate> {
  await requireAdmin();
  const _id = parseId(id);
  const parsedSlot = slotSchema.safeParse(slot);
  const startsAt = parsedSlot.success ? clinicDateTime(parsedSlot.data.date, parsedSlot.data.time) : null;
  if (!_id || !startsAt) return { ok: false, error: "invalid" };
  return refreshed(_id, await accept(_id, startsAt));
}

export async function rejectRequest(id: unknown): Promise<RequestUpdate> {
  await requireAdmin();
  const _id = parseId(id);
  if (!_id) return { ok: false, error: "invalid" };
  return refreshed(_id, await reject(_id));
}

export async function deleteRequest(id: unknown): Promise<{ ok: boolean }> {
  await requireAdmin();
  const _id = parseId(id);
  if (!_id) return { ok: false };
  return { ok: await remove(_id) };
}
