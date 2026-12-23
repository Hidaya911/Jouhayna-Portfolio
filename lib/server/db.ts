import "server-only";
import { MongoClient, type ObjectId } from "mongodb";
import { env } from "./env";

/* Document shapes, matching the $jsonSchema validators in the database. */

export type AdminDoc = {
  _id: 1;
  full_name: string;
  email: string;
  password_hash: string;
  created_at: Date;
  /** Sessions issued before this moment are no longer accepted. */
  password_changed_at?: Date;
};

export type Gender = "female" | "male";
export type MaritalStatus = "single" | "married" | "separated" | "widowed";

export type ClientDoc = {
  _id: ObjectId;
  full_name: string;
  phone: string;
  gender: Gender;
  created_at: Date;
};

export type PackageDoc = {
  _id: number;
  name_ar: string;
  name_en: string;
  sessions_count: number;
  price_aed: number;
  price_usd: number;
  per_session_aed: number;
  per_session_usd: number;
  is_active: boolean;
};

export type BookingStatus = "new" | "accepted" | "rejected";

export type BookingRequestDoc = {
  _id: ObjectId;
  client_id: ObjectId;
  package_id: number;
  admin_id: 1;
  status: BookingStatus;
  preferred_time: string;
  client_note: string | null;
  price_aed: number;
  price_usd: number;
  contacted_at: Date | null;
  decided_at: Date | null;
  created_at: Date;
};

export type IntakeFormDoc = {
  _id: ObjectId;
  booking_request_id: ObjectId;
  age: number;
  marital_status: MaritalStatus;
  occupation: string;
  reason: string;
  symptoms: string;
  had_counselling: boolean;
  has_diagnosis: boolean;
  diagnosis_details: string | null;
  takes_medication: boolean;
  medication_names: string | null;
  has_chronic_condition: boolean;
  chronic_details: string | null;
};

export type SessionDoc = {
  _id: ObjectId;
  booking_request_id: ObjectId;
  session_number: number;
  starts_at: Date;
  status: "scheduled" | "completed" | "cancelled";
  created_at: Date;
};

export type RateLimitDoc = {
  _id: string;
  count: number;
  expires_at: Date;
};

/* One client per server process; reused across hot reloads in development. */

const globalForMongo = globalThis as typeof globalThis & { _mongoClient?: Promise<MongoClient> };

function getClient(): Promise<MongoClient> {
  globalForMongo._mongoClient ??= new MongoClient(env.mongodbUri, {
    serverSelectionTimeoutMS: 10_000,
  })
    .connect()
    .catch((error) => {
      globalForMongo._mongoClient = undefined;
      throw error;
    });
  return globalForMongo._mongoClient;
}

export async function collections() {
  const client = await getClient();
  const db = client.db();
  return {
    client,
    admin: db.collection<AdminDoc>("admin"),
    clients: db.collection<ClientDoc>("clients"),
    packages: db.collection<PackageDoc>("packages"),
    bookingRequests: db.collection<BookingRequestDoc>("booking_requests"),
    intakeForms: db.collection<IntakeFormDoc>("intake_forms"),
    sessions: db.collection<SessionDoc>("sessions"),
    rateLimits: db.collection<RateLimitDoc>("rate_limits"),
  };
}
