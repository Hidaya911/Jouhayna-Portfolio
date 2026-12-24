"use server";

import { ObjectId } from "mongodb";
import { requireAdmin } from "@/lib/auth/session";
import { getRequest } from "@/lib/server/request-list";
import { objectIdSchema } from "@/lib/server/validation";
import { whatsappLink, writeMessage } from "@/lib/server/whatsapp-draft";

export type WhatsAppMessage =
  | { ok: true; url: string }
  | { ok: false; error: "invalid" | "not-found" };

/**
 * Admin only. Prepares the WhatsApp message for a request and returns the
 * link that opens the client's chat with the message already typed.
 * The admin can still edit it in WhatsApp before sending.
 */
export async function prepareWhatsAppMessage(id: unknown): Promise<WhatsAppMessage> {
  await requireAdmin();
  const parsed = objectIdSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "invalid" };

  // Read the request from the database, not from the browser, so the name,
  // number and gender in the message are always the stored ones.
  const request = await getRequest(new ObjectId(parsed.data));
  if (!request) return { ok: false, error: "not-found" };

  return { ok: true, url: whatsappLink(request.phone, writeMessage(request)) };
}
