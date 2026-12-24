import type { BookingRequest, RequestStatus } from "@/lib/types";

export type StatusFilter = "all" | RequestStatus;

export const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "الكل" },
  { value: "new", label: "جديدة" },
  { value: "accepted", label: "مقبولة" },
  { value: "rejected", label: "مرفوضة" },
];

export const STATUS_LABEL: Record<RequestStatus, string> = {
  new: "جديد",
  accepted: "مقبول",
  rejected: "مرفوض",
};

/** Which date the date filter looks at. */
export type DateBasis = "session" | "received";

/** An inclusive range of "YYYY-MM-DD" days; an empty end is open. */
export type DateFilter = { basis: DateBasis; from: string; to: string };

export const NO_DATE_FILTER: DateFilter = { basis: "session", from: "", to: "" };

export const DATE_BASIS_OPTIONS: Array<{ value: DateBasis; label: string }> = [
  { value: "session", label: "موعد الجلسة" },
  { value: "received", label: "تاريخ الطلب" },
];

export function isDateFilterActive(filter: DateFilter) {
  return filter.from !== "" || filter.to !== "";
}

/** Everything the requests list can be narrowed by. Applied by the database. */
export type RequestFilters = DateFilter & { status: StatusFilter; query: string };

export const DEFAULT_FILTERS: RequestFilters = { ...NO_DATE_FILTER, status: "all", query: "" };

export function areFiltersActive(filters: RequestFilters) {
  return filters.status !== "all" || filters.query.trim() !== "" || isDateFilterActive(filters);
}

/** A session-date range lists appointments (accepted requests), nearest first. */
export function isSessionAgenda(filters: DateFilter) {
  return filters.basis === "session" && isDateFilterActive(filters);
}

export const PAGE_SIZE = 30;

export type StatusCounts = Record<StatusFilter, number>;

/** One page of the list, with counts for the status buttons and where the next page starts. */
export type RequestPage = {
  requests: BookingRequest[];
  counts: StatusCounts;
  nextCursor: string | null;
};

/** One-line status shown under the client's name. */
export function describeStatus(request: BookingRequest): string {
  if (request.status === "accepted") return `مقبول، الموعد: ${request.slot}`;
  if (request.status === "rejected") return "مرفوض";
  return request.contacted ? "جديد، تم التواصل عبر واتساب" : "جديد، لم يتم التواصل بعد";
}
