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

export function matchesFilter(request: BookingRequest, filter: StatusFilter) {
  return filter === "all" || request.status === filter;
}

/** One-line status shown under the client's name. */
export function describeStatus(request: BookingRequest): string {
  if (request.status === "accepted") return `مقبول، الموعد: ${request.slot}`;
  if (request.status === "rejected") return "مرفوض";
  return request.contacted ? "جديد، تم التواصل عبر واتساب" : "جديد، لم يتم التواصل بعد";
}
