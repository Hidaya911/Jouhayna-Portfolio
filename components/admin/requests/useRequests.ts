"use client";

import { useState, useTransition } from "react";
import {
  acceptRequest,
  deleteRequest,
  markContacted,
  rejectRequest,
  type RequestUpdate,
} from "@/lib/actions/requests";
import { matchesFilter, type StatusFilter } from "@/lib/requests";
import type { BookingRequest } from "@/lib/types";

export type Panel = "none" | "accept" | "delete";

const FAILED = "تعذّر حفظ التغيير. تحققي من الاتصال وحاولي مرة أخرى.";
const GONE = "لم يعد هذا الطلب موجودًا.";

/** State and actions for the admin requests view. Every change is saved on the server first. */
export function useRequests(initial: BookingRequest[]) {
  const [requests, setRequests] = useState(initial);
  // Next keeps this page mounted between visits; when the server sends a fresh list
  // (e.g. coming back from Settings), show it instead of the copy from the first visit.
  const [serverList, setServerList] = useState(initial);
  if (initial !== serverList) {
    setServerList(initial);
    setRequests(initial);
  }
  const [selectedId, setSelectedId] = useState<string | null>(initial[0]?.id ?? null);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [panel, setPanel] = useState<Panel>("none");
  const [error, setError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  /** On small screens, whether the detail pane replaces the list. */
  const [showDetail, setShowDetail] = useState(false);

  const visible = requests.filter((r) => matchesFilter(r, filter) && r.name.includes(query.trim()));
  const selected = requests.find((r) => r.id === selectedId) ?? null;
  const countFor = (f: StatusFilter) => requests.filter((r) => matchesFilter(r, f)).length;

  const forget = (id: string) => {
    setRequests((all) => all.filter((r) => r.id !== id));
    setSelectedId(null);
    setPanel("none");
    setShowDetail(false);
  };

  const run = (save: (id: string) => Promise<RequestUpdate>) => {
    if (!selected) return;
    const id = selected.id;
    setError(null);
    startTransition(async () => {
      try {
        const result = await save(id);
        if (result.ok) {
          setRequests((all) => all.map((r) => (r.id === id ? result.request : r)));
          setPanel("none");
        } else if (result.error === "not-found") {
          forget(id);
          setError(GONE);
        } else {
          setError(FAILED);
        }
      } catch {
        setError(FAILED);
      }
    });
  };

  return {
    visible,
    selected,
    filter,
    query,
    panel,
    showDetail,
    busy,
    error,
    countFor,
    setFilter,
    setQuery,
    togglePanel: (next: Panel) => setPanel((current) => (current === next ? "none" : next)),
    closePanel: () => setPanel("none"),
    select: (id: string) => {
      setSelectedId(id);
      setPanel("none");
      setError(null);
      setShowDetail(true);
    },
    backToList: () => {
      setShowDetail(false);
      setPanel("none");
    },
    markContacted: () => run(markContacted),
    accept: (slot: { date: string; time: string }) => run((id) => acceptRequest(id, slot)),
    reject: () => run(rejectRequest),
    remove: () => {
      if (!selected) return;
      const id = selected.id;
      setError(null);
      startTransition(async () => {
        try {
          const result = await deleteRequest(id);
          forget(id);
          if (!result.ok) setError(GONE);
        } catch {
          setError(FAILED);
        }
      });
    },
  };
}
