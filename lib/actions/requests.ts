"use server";

import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth/session";
import {
  acceptRequest as accept,
  deleteRequest as remove,
  markContacted as contacted,
  rejectRequest as reject,
} from "@/lib/server/bookings";
import { getRequest, listRequests } from "@/lib/server/request-list";
import {
  cursorSchema,
  listLimitSchema,
  objectIdSchema,
  requestFiltersSchema,
  slotSchema,
} from "@/lib/server/validation";
import { PAGE_SIZE, type RequestPage } from "@/lib/requests";
import { clinicDateTime } from "@/lib/time";
import type { BookingRequest } from "@/lib/types";

/** Admin only. Each action re-checks the session; the page being protected is not enough. */

export type ListResult = { ok: true; page: RequestPage } | { ok: false };

/** A page of requests for the given filters, starting after `cursor` (null for the first page). */
export async function loadRequests(filters: unknown, cursor: unknown = null, limit: unknown = PAGE_SIZE): Promise<ListResult> {
  const parsed = requestFiltersSchema.safeParse(filters);
  const parsedCursor = cursorSchema.safeParse(cursor);
  const parsedLimit = listLimitSchema.safeParse(limit);
  if (!parsed.success || !parsedCursor.success || !parsedLimit.success) {
    await requireAdmin();
    return { ok: false };
  }
  // Read-only: the query runs alongside the session check, and nothing is
  // returned unless the check passes (requireAdmin redirects otherwise).
  const [, page] = await Promise.all([
    requireAdmin(),
    listRequests(parsed.data, parsedCursor.data, parsedLimit.data),
  ]);
  return { ok: true, page };
}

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
