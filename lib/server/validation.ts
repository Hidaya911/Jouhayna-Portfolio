import "server-only";
import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);
const yesNo = z.enum(["yes", "no"]).transform((v) => v === "yes");

/** "+971 50 000-0001" or "00971…" → "+971500000001" (E.164, as the database requires). */
const phone = z
  .string()
  .transform((v) => v.replace(/[\s\-().]/g, "").replace(/^00/, "+"))
  .pipe(z.string().regex(/^\+[1-9][0-9]{6,14}$/));

/** The booking form as sent by the browser, checked and converted to stored values. */
export const bookingSchema = z
  .object({
    name: text(100),
    gender: z.enum(["female", "male"]),
    age: z
      .string()
      .trim()
      .regex(/^\d{1,3}$/)
      .transform(Number)
      .pipe(z.number().int().min(1).max(120)),
    occupation: text(120),
    maritalStatus: z.enum(["single", "married", "separated", "widowed"]),
    phone,
    reason: text(3000),
    symptoms: text(3000),
    previousCounseling: yesNo,
    hasDiagnosis: yesNo,
    diagnosis: optionalText(500),
    takesMedication: yesNo,
    medication: optionalText(500),
    hasChronicCondition: yesNo,
    chronicCondition: optionalText(500),
    preferredTime: text(300),
    packageId: z.enum(["1", "2", "3"]).transform(Number),
    note: optionalText(2000),
    website: z.string().max(200),
  })
  .refine((v) => !v.hasChronicCondition || v.chronicCondition, { path: ["chronicCondition"] });

export type BookingInput = z.output<typeof bookingSchema>;

export const profileSchema = z.object({
  name: text(100),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
});

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const newPasswordSchema = z.string().min(PASSWORD_MIN).max(PASSWORD_MAX);

export const objectIdSchema = z.string().regex(/^[0-9a-f]{24}$/);
export const slotSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
});

const day = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]);

/** The admin list filters, as sent by the browser. */
export const requestFiltersSchema = z.object({
  status: z.enum(["all", "new", "accepted", "rejected"]),
  basis: z.enum(["session", "received"]),
  from: day,
  to: day,
  query: z.string().trim().max(100),
});

export const cursorSchema = z
  .string()
  .regex(/^\d{1,15}\.[0-9a-f]{24}$/)
  .nullable();

/** Up to this many requests at once, to reload what is already shown after a change. */
export const listLimitSchema = z.number().int().min(1).max(300);
