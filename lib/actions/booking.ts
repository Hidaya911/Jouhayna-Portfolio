"use server";

import { createBooking, UnknownPackageError } from "@/lib/server/bookings";
import { clientAddress, hit } from "@/lib/server/rate-limit";
import { bookingSchema } from "@/lib/server/validation";
import type { ActionResult, BookingFormValues } from "@/lib/types";

export type BookingError = "invalid" | "too-many" | "server";

/** Public: anyone can send a booking request, so everything is checked here. */
export async function submitBooking(values: BookingFormValues): Promise<ActionResult<BookingError>> {
  const parsed = bookingSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalid" };

  // A filled honeypot means a bot: pretend it worked and store nothing.
  if (parsed.data.website) return { ok: true };

  if (!(await hit("booking", await clientAddress(), 5, 60 * 60))) return { ok: false, error: "too-many" };

  try {
    await createBooking(parsed.data);
    return { ok: true };
  } catch (error) {
    if (error instanceof UnknownPackageError) return { ok: false, error: "invalid" };
    console.error("Saving a booking failed", error);
    return { ok: false, error: "server" };
  }
}
