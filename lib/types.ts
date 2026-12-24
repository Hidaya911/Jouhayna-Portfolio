/** The package _id in the database. */
export type PackageId = 1 | 2 | 3;

export type SessionPackage = {
  id: PackageId;
  title: string;
  titleEn: string;
  shortTitle: string;
  priceAed: string;
  priceUsd: string;
  /** Per-session note shown under the price. */
  detail: string;
  detailUsd?: string;
  cta: string;
};

export type YesNo = "yes" | "no";

/** What the client fills in on the booking form. */
export type BookingFormValues = {
  name: string;
  gender: string;
  age: string;
  occupation: string;
  maritalStatus: string;
  phone: string;
  reason: string;
  symptoms: string;
  previousCounseling: YesNo | "";
  hasDiagnosis: YesNo | "";
  diagnosis: string;
  takesMedication: YesNo | "";
  medication: string;
  hasChronicCondition: YesNo | "";
  chronicCondition: string;
  preferredTime: string;
  /** The chosen package id, as the radio value ("1", "2" or "3"). */
  packageId: string;
  /** Honeypot: stays empty for people, bots tend to fill it. */
  website: string;
  note: string;
};

export type AdminProfile = {
  name: string;
  email: string;
};

export type RequestStatus = "new" | "accepted" | "rejected";

/** A booking request as the admin sees it, already formatted for display. */
export type BookingRequest = {
  id: string;
  name: string;
  status: RequestStatus;
  contacted: boolean;
  receivedAt: string;
  /** The day the request arrived, "YYYY-MM-DD" in the clinic time zone, for filtering. */
  receivedDate: string;
  /** Confirmed appointment, set once accepted. */
  slot?: string;
  /** The appointment as date and time input values, to prefill a change. */
  slotInputs?: { date: string; time: string };
  packageTitle: string;
  priceAed: number;
  priceUsd: number;
  preferredTime: string;
  phone: string;
  age: string;
  gender: string;
  maritalStatus: string;
  occupation: string;
  reason: string;
  symptoms: string;
  previousCounseling: string;
  diagnosis: string;
  medication: string;
  chronicCondition: string;
  note: string;
};

/** What a server action reports back to a form. */
export type ActionResult<E extends string = string> = { ok: true } | { ok: false; error: E };
