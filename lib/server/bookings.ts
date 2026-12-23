import "server-only";
import { ObjectId, type Document } from "mongodb";
import { ADMIN_ID } from "@/lib/auth/session";
import { GENDER_OPTIONS, labelOf, MARITAL_STATUS_OPTIONS } from "@/lib/data/intake";
import { formatDay, formatSlot, toClinicInputs } from "@/lib/time";
import type { BookingRequest } from "@/lib/types";
import {
  collections,
  type BookingRequestDoc,
  type ClientDoc,
  type IntakeFormDoc,
  type PackageDoc,
  type SessionDoc,
} from "./db";
import type { BookingInput } from "./validation";

export class UnknownPackageError extends Error {}

/** Saves a new request: the client (reused when name and phone match), the request and its intake form, atomically. */
export async function createBooking(input: BookingInput): Promise<void> {
  const { client, clients, packages, bookingRequests, intakeForms } = await collections();

  const pack = await packages.findOne({ _id: input.packageId, is_active: true });
  if (!pack) throw new UnknownPackageError();

  const now = new Date();
  await client.withSession((session) =>
    session.withTransaction(async () => {
      const person = await clients.findOneAndUpdate(
        { phone: input.phone, full_name: input.name },
        { $setOnInsert: { phone: input.phone, full_name: input.name, gender: input.gender, created_at: now } },
        { upsert: true, returnDocument: "after", session },
      );
      if (!person) throw new Error("Client upsert returned nothing");

      const requestId = new ObjectId();
      await bookingRequests.insertOne(
        {
          _id: requestId,
          client_id: person._id,
          package_id: pack._id,
          admin_id: ADMIN_ID,
          status: "new",
          preferred_time: input.preferredTime,
          client_note: input.note,
          price_aed: pack.price_aed,
          price_usd: pack.price_usd,
          contacted_at: null,
          decided_at: null,
          created_at: now,
        },
        { session },
      );

      await intakeForms.insertOne(
        {
          _id: new ObjectId(),
          booking_request_id: requestId,
          age: input.age,
          marital_status: input.maritalStatus,
          occupation: input.occupation,
          reason: input.reason,
          symptoms: input.symptoms,
          had_counselling: input.previousCounseling,
          has_diagnosis: input.hasDiagnosis,
          diagnosis_details: input.hasDiagnosis ? input.diagnosis : null,
          takes_medication: input.takesMedication,
          medication_names: input.takesMedication ? input.medication : null,
          has_chronic_condition: input.hasChronicCondition,
          chronic_details: input.hasChronicCondition ? input.chronicCondition : null,
        },
        { session },
      );
    }),
  );
}

/* Reading requests for the admin */

type JoinedRequest = BookingRequestDoc & {
  client: ClientDoc;
  intake?: IntakeFormDoc;
  pack?: PackageDoc;
  firstSession?: SessionDoc;
};

function joinPipeline(match: Document): Document[] {
  return [
    { $match: match },
    { $sort: { created_at: -1 } },
    { $lookup: { from: "clients", localField: "client_id", foreignField: "_id", as: "client" } },
    { $unwind: "$client" },
    { $lookup: { from: "intake_forms", localField: "_id", foreignField: "booking_request_id", as: "intake" } },
    { $lookup: { from: "packages", localField: "package_id", foreignField: "_id", as: "pack" } },
    {
      $lookup: {
        from: "sessions",
        let: { id: "$_id" },
        pipeline: [{ $match: { $expr: { $eq: ["$booking_request_id", "$$id"] }, session_number: 1 } }],
        as: "firstSession",
      },
    },
    { $set: { intake: { $first: "$intake" }, pack: { $first: "$pack" }, firstSession: { $first: "$firstSession" } } },
  ];
}

const yesNo = (value: boolean | undefined, details?: string | null) =>
  value ? (details ? `نعم: ${details}` : "نعم") : "لا";

function toView(doc: JoinedRequest): BookingRequest {
  const { client, intake, pack, firstSession } = doc;
  const accepted = doc.status === "accepted" && firstSession;
  return {
    id: doc._id.toHexString(),
    name: client.full_name,
    status: doc.status,
    contacted: doc.contacted_at !== null,
    receivedAt: formatDay(doc.created_at),
    slot: accepted ? formatSlot(firstSession.starts_at) : undefined,
    slotInputs: accepted ? toClinicInputs(firstSession.starts_at) : undefined,
    packageTitle: pack?.name_ar ?? `باقة ${doc.package_id}`,
    priceAed: doc.price_aed,
    priceUsd: doc.price_usd,
    preferredTime: doc.preferred_time,
    phone: client.phone,
    gender: labelOf(GENDER_OPTIONS, client.gender),
    age: intake ? String(intake.age) : "",
    maritalStatus: intake ? labelOf(MARITAL_STATUS_OPTIONS, intake.marital_status) : "",
    occupation: intake?.occupation ?? "",
    reason: intake?.reason ?? "",
    symptoms: intake?.symptoms ?? "",
    previousCounseling: yesNo(intake?.had_counselling),
    diagnosis: yesNo(intake?.has_diagnosis, intake?.diagnosis_details),
    medication: yesNo(intake?.takes_medication, intake?.medication_names),
    chronicCondition: yesNo(intake?.has_chronic_condition, intake?.chronic_details),
    note: doc.client_note || "لا توجد",
  };
}

export async function listRequests(): Promise<BookingRequest[]> {
  const { bookingRequests } = await collections();
  const docs = await bookingRequests.aggregate<JoinedRequest>(joinPipeline({})).toArray();
  return docs.map(toView);
}

export async function getRequest(id: ObjectId): Promise<BookingRequest | null> {
  const { bookingRequests } = await collections();
  const [doc] = await bookingRequests.aggregate<JoinedRequest>(joinPipeline({ _id: id })).toArray();
  return doc ? toView(doc) : null;
}

/* Admin decisions. Each returns false when the request no longer exists. */

export async function markContacted(id: ObjectId): Promise<boolean> {
  const { bookingRequests } = await collections();
  const result = await bookingRequests.updateOne({ _id: id }, { $set: { contacted_at: new Date() } });
  return result.matchedCount === 1;
}

/** Accepts the request and books (or moves) its first session. */
export async function acceptRequest(id: ObjectId, startsAt: Date): Promise<boolean> {
  const { client, bookingRequests, sessions } = await collections();
  const now = new Date();
  let found = false;
  await client.withSession((session) =>
    session.withTransaction(async () => {
      const result = await bookingRequests.updateOne(
        { _id: id },
        { $set: { status: "accepted", decided_at: now } },
        { session },
      );
      found = result.matchedCount === 1;
      if (!found) return;
      await sessions.updateOne(
        { booking_request_id: id, session_number: 1 },
        {
          $set: { starts_at: startsAt, status: "scheduled" },
          $setOnInsert: { booking_request_id: id, session_number: 1, created_at: now },
        },
        { upsert: true, session },
      );
    }),
  );
  return found;
}

export async function rejectRequest(id: ObjectId): Promise<boolean> {
  const { client, bookingRequests, sessions } = await collections();
  let found = false;
  await client.withSession((session) =>
    session.withTransaction(async () => {
      const result = await bookingRequests.updateOne(
        { _id: id },
        { $set: { status: "rejected", decided_at: new Date() } },
        { session },
      );
      found = result.matchedCount === 1;
      if (found) await sessions.deleteMany({ booking_request_id: id, status: "scheduled" }, { session });
    }),
  );
  return found;
}

/** Deletes the request with its intake answers and sessions, and the client if nothing else refers to them. */
export async function deleteRequest(id: ObjectId): Promise<boolean> {
  const { client, clients, bookingRequests, intakeForms, sessions } = await collections();
  let found = false;
  await client.withSession((session) =>
    session.withTransaction(async () => {
      const request = await bookingRequests.findOneAndDelete({ _id: id }, { session });
      found = request !== null;
      if (!request) return;
      await intakeForms.deleteMany({ booking_request_id: id }, { session });
      await sessions.deleteMany({ booking_request_id: id }, { session });
      const others = await bookingRequests.countDocuments({ client_id: request.client_id }, { session, limit: 1 });
      if (others === 0) await clients.deleteOne({ _id: request.client_id }, { session });
    }),
  );
  return found;
}
