import "server-only";
import { ObjectId } from "mongodb";
import { ADMIN_ID } from "@/lib/auth/session";
import { collections } from "./db";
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

/* Admin decisions (reading the list is in request-list.ts). Each returns false when the request no longer exists. */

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
