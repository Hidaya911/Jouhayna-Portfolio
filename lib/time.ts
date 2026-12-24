/**
 * Dates are stored in UTC and shown in the clinic's time zone, so the admin
 * and the server agree on what "Thursday 5:00 PM" means wherever they run.
 */
export const CLINIC_TIME_ZONE = "Asia/Dubai";

const LOCALE = "ar-EG-u-nu-latn";

function zonedParts(date: Date, timeZone = CLINIC_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute"), second: get("second") };
}

function offsetMs(date: Date): number {
  const p = zonedParts(date);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000;
}

/** "2026-12-24" + "17:00" in the clinic's time zone, as a UTC Date. Null if invalid. */
export function clinicDateTime(date: string, time: string): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !t) return null;
  const [year, month, day, hour, minute] = [d[1], d[2], d[3], t[1], t[2]].map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  const check = new Date(asUtc);
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day || hour > 23 || minute > 59) return null;

  let result = asUtc - offsetMs(new Date(asUtc));
  result = asUtc - offsetMs(new Date(result));
  return new Date(result);
}

/** The date and time inputs' values for a stored moment. */
export function toClinicInputs(date: Date): { date: string; time: string } {
  const p = zonedParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return { date: `${p.year}-${pad(p.month)}-${pad(p.day)}`, time: `${pad(p.hour)}:${pad(p.minute)}` };
}

/** "الخميس 24 ديسمبر" */
export function formatWeekday(date: Date): string {
  return date
    .toLocaleDateString(LOCALE, { timeZone: CLINIC_TIME_ZONE, weekday: "long", day: "numeric", month: "long" })
    .replace("،", "");
}

/** "5:00 م" */
export function formatTime(date: Date): string {
  const { hour, minute } = zonedParts(date);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "ص" : "م"}`;
}

/** "الخميس 24 ديسمبر، 5:00 م" */
export function formatSlot(date: Date): string {
  return `${formatWeekday(date)}، ${formatTime(date)}`;
}

/** "22 ديسمبر" */
export function formatDay(date: Date): string {
  return date.toLocaleDateString(LOCALE, { timeZone: CLINIC_TIME_ZONE, day: "numeric", month: "long" });
}

/** A "YYYY-MM-DD" day shifted by whole days. */
export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
