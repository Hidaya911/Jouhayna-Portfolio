import "server-only";
import { ObjectId, type Document, type Filter } from "mongodb";
import { GENDER_OPTIONS, labelOf, MARITAL_STATUS_OPTIONS } from "@/lib/data/intake";
import { isSessionAgenda, PAGE_SIZE, type RequestFilters, type RequestPage, type StatusCounts } from "@/lib/requests";
import { addDays, clinicDateTime, formatDay, formatSlot, toClinicInputs } from "@/lib/time";
import type { BookingRequest } from "@/lib/types";
import {
  collections,
  type BookingRequestDoc,
  type ClientDoc,
  type IntakeFormDoc,
  type PackageDoc,
  type SessionDoc,
} from "./db";

/**
 * Reading booking requests for the admin, filtered and paged by the database.
 * Every query narrows and limits first (using the indexes), then joins the
 * related documents for that page only.
 */

type JoinedRequest = BookingRequestDoc & {
  client: ClientDoc;
  intake?: IntakeFormDoc;
  pack?: PackageDoc;
  firstSession?: SessionDoc;
};

/** Attaches the client, intake answers, package and first session to each request. */
const JOINS: Document[] = [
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
    receivedDate: toClinicInputs(doc.created_at).date,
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

export async function getRequest(id: ObjectId): Promise<BookingRequest | null> {
  const { bookingRequests } = await collections();
  const [doc] = await bookingRequests.aggregate<JoinedRequest>([{ $match: { _id: id } }, ...JOINS]).toArray();
  return doc ? toView(doc) : null;
}

/* Cursor: where the next page starts, as "<epoch ms>.<object id>". */

type Cursor = { at: Date; id: ObjectId };

function encodeCursor(at: Date, id: ObjectId): string {
  return `${at.getTime()}.${id.toHexString()}`;
}

function decodeCursor(cursor: string | null): Cursor | null {
  const match = cursor ? /^(\d{1,15})\.([0-9a-f]{24})$/.exec(cursor) : null;
  return match ? { at: new Date(Number(match[1])), id: new ObjectId(match[2]) } : null;
}

/** An inclusive range of clinic days as UTC bounds: [from 00:00, the day after `to` 00:00). */
function dayRange(from: string, to: string): { $gte?: Date; $lt?: Date } | null {
  const range: { $gte?: Date; $lt?: Date } = {};
  if (from) range.$gte = clinicDateTime(from, "00:00") ?? undefined;
  if (to) range.$lt = clinicDateTime(addDays(to, 1), "00:00") ?? undefined;
  return range.$gte || range.$lt ? range : null;
}

/** Ids of clients whose name contains the search text, or null when not searching by name. */
async function clientIdsMatching(query: string): Promise<ObjectId[] | null> {
  const text = query.trim();
  if (!text) return null;
  const { clients } = await collections();
  const pattern = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const found = await clients
    .find({ full_name: { $regex: pattern, $options: "i" } }, { projection: { _id: 1 } })
    .limit(1000)
    .toArray();
  return found.map((c) => c._id);
}

const EMPTY_COUNTS: StatusCounts = { all: 0, new: 0, accepted: 0, rejected: 0 };
const EMPTY_PAGE: RequestPage = { requests: [], counts: EMPTY_COUNTS, nextCursor: null };

/** One page of requests matching the filters. `limit` may exceed a page to reload what is already shown. */
export async function listRequests(
  filters: RequestFilters,
  cursor: string | null = null,
  limit = PAGE_SIZE,
): Promise<RequestPage> {
  const clientIds = await clientIdsMatching(filters.query);
  if (clientIds?.length === 0) return EMPTY_PAGE;

  const after = decodeCursor(cursor);
  return isSessionAgenda(filters)
    ? sessionAgenda(filters, clientIds, after, limit)
    : byRequestDate(filters, clientIds, after, limit);
}

/** Requests newest first, optionally within a range of days they arrived. Uses the created_at indexes. */
async function byRequestDate(
  filters: RequestFilters,
  clientIds: ObjectId[] | null,
  after: Cursor | null,
  limit: number,
): Promise<RequestPage> {
  const { bookingRequests } = await collections();

  const base: Filter<BookingRequestDoc> = {};
  const range = filters.basis === "received" ? dayRange(filters.from, filters.to) : null;
  if (range) base.created_at = range;
  if (clientIds) base.client_id = { $in: clientIds };

  const match: Filter<BookingRequestDoc> = { ...base };
  if (filters.status !== "all") match.status = filters.status;
  if (after) match.$or = [{ created_at: { $lt: after.at } }, { created_at: after.at, _id: { $lt: after.id } }];

  const [docs, grouped] = await Promise.all([
    bookingRequests
      .aggregate<JoinedRequest>([{ $match: match }, { $sort: { created_at: -1, _id: -1 } }, { $limit: limit + 1 }, ...JOINS])
      .toArray(),
    bookingRequests.aggregate<{ _id: keyof StatusCounts; count: number }>([
      { $match: base },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]).toArray(),
  ]);

  const counts = { ...EMPTY_COUNTS };
  for (const { _id, count } of grouped) {
    counts[_id] = count;
    counts.all += count;
  }

  const page = docs.slice(0, limit);
  const last = page.at(-1);
  return {
    requests: page.map(toView),
    counts,
    nextCursor: docs.length > limit && last ? encodeCursor(last.created_at, last._id) : null,
  };
}

/** Accepted requests whose first session falls in the range, nearest first. Uses the sessions starts_at index. */
async function sessionAgenda(
  filters: RequestFilters,
  clientIds: ObjectId[] | null,
  after: Cursor | null,
  limit: number,
): Promise<RequestPage> {
  // Only accepted requests have appointments.
  if (filters.status === "new" || filters.status === "rejected") {
    return { ...EMPTY_PAGE, counts: { ...EMPTY_COUNTS, ...(await countAgenda(filters, clientIds)) } };
  }
  const { sessions } = await collections();

  const sessionMatch: Filter<SessionDoc> = { ...agendaSessionMatch(filters) };
  if (after) sessionMatch.$or = [{ starts_at: { $gt: after.at } }, { starts_at: after.at, _id: { $gt: after.id } }];

  const [docs, counts] = await Promise.all([
    sessions
      .aggregate<JoinedRequest & { cursorAt: Date; cursorId: ObjectId }>([
        { $match: sessionMatch },
        { $sort: { starts_at: 1, _id: 1 } },
        ...agendaRequestStages(clientIds),
        { $limit: limit + 1 },
        { $replaceWith: { $mergeObjects: ["$request", { cursorAt: "$starts_at", cursorId: "$_id" }] } },
        ...JOINS,
      ])
      .toArray(),
    countAgenda(filters, clientIds),
  ]);

  const page = docs.slice(0, limit);
  const last = page.at(-1);
  return {
    requests: page.map(toView),
    counts: { ...EMPTY_COUNTS, ...counts },
    nextCursor: docs.length > limit && last ? encodeCursor(last.cursorAt, last.cursorId) : null,
  };
}

function agendaSessionMatch(filters: RequestFilters): Filter<SessionDoc> {
  return { session_number: 1, status: "scheduled", starts_at: dayRange(filters.from, filters.to) ?? {} };
}

/** Joins each session to its request and keeps accepted ones (of the searched clients). */
function agendaRequestStages(clientIds: ObjectId[] | null): Document[] {
  return [
    { $lookup: { from: "booking_requests", localField: "booking_request_id", foreignField: "_id", as: "request" } },
    { $unwind: "$request" },
    { $match: { "request.status": "accepted", ...(clientIds && { "request.client_id": { $in: clientIds } }) } },
  ];
}

async function countAgenda(filters: RequestFilters, clientIds: ObjectId[] | null): Promise<Partial<StatusCounts>> {
  const { sessions } = await collections();
  const [result] = await sessions
    .aggregate<{ n: number }>([{ $match: agendaSessionMatch(filters) }, ...agendaRequestStages(clientIds), { $count: "n" }])
    .toArray();
  const n = result?.n ?? 0;
  return { all: n, accepted: n };
}
