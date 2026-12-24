"use client";

import { useRef, useState, useTransition } from "react";
import {
  acceptRequest,
  deleteRequest,
  loadRequests,
  markContacted,
  rejectRequest,
  type RequestUpdate,
} from "@/lib/actions/requests";
import { areFiltersActive, DEFAULT_FILTERS, PAGE_SIZE, type RequestFilters, type RequestPage } from "@/lib/requests";
import type { BookingRequest } from "@/lib/types";

export type Panel = "none" | "accept" | "delete";

const FAILED = "تعذّر حفظ التغيير. تحققي من الاتصال وحاولي مرة أخرى.";
const GONE = "لم يعد هذا الطلب موجودًا.";
const LOAD_FAILED = "تعذّر تحميل الطلبات. تحققي من الاتصال وحاولي مرة أخرى.";
const SEARCH_DELAY_MS = 300;
/** Upper bound when reloading the pages already shown after a change. */
const MAX_RELOAD = 300;

/**
 * State and actions for the admin requests view. The database does the
 * filtering and paging; this keeps the current page(s) and the selection.
 */
export function useRequests(initial: RequestPage) {
  const [page, setPage] = useState(initial);
  const [filters, setFilters] = useState<RequestFilters>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<BookingRequest | null>(initial.requests[0] ?? null);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>("none");
  const [error, setError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  /** On small screens, whether the detail pane replaces the list. */
  const [showDetail, setShowDetail] = useState(false);

  // Next keeps this page mounted between visits. When the server sends a fresh
  // first page (e.g. coming back from Settings), start again from it.
  const [serverPage, setServerPage] = useState(initial);
  if (initial !== serverPage) {
    setServerPage(initial);
    setPage(initial);
    setFilters(DEFAULT_FILTERS);
  }

  /** Only the latest request's answer is shown, so a slow older one can't overwrite it. */
  const ticket = useRef(0);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = async (next: RequestFilters, options: { append?: boolean; limit?: number } = {}) => {
    const mine = ++ticket.current;
    setLoading(true);
    setListError(null);
    try {
      const result = await loadRequests(next, options.append ? page.nextCursor : null, options.limit ?? PAGE_SIZE);
      if (mine !== ticket.current) return;
      if (!result.ok) return setListError(LOAD_FAILED);
      const fresh = result.page;
      setPage((current) =>
        options.append ? { ...fresh, requests: [...current.requests, ...fresh.requests] } : fresh,
      );
      // Keep the open request up to date if it is in the new results.
      setSelected((open) => (open && fresh.requests.find((r) => r.id === open.id)) || open);
    } catch {
      if (mine === ticket.current) setListError(LOAD_FAILED);
    } finally {
      if (mine === ticket.current) setLoading(false);
    }
  };

  /** Reloads everything currently shown, e.g. after a change or when returning to the tab. */
  const reload = () => load(filters, { limit: Math.min(Math.max(page.requests.length, PAGE_SIZE), MAX_RELOAD) });

  const changeFilters = (change: Partial<RequestFilters>) => {
    const next = { ...filters, ...change };
    setFilters(next);
    clearTimeout(searchTimer.current);
    // Wait for a pause in typing before searching by name.
    if ("query" in change) searchTimer.current = setTimeout(() => load(next), SEARCH_DELAY_MS);
    else load(next);
  };

  const close = () => {
    setSelected(null);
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
          setSelected(result.request);
          setPanel("none");
        } else if (result.error === "not-found") {
          close();
          setError(GONE);
        } else {
          return setError(FAILED);
        }
        // Status and dates changed: the list and its counts may change too.
        await reload();
      } catch {
        setError(FAILED);
      }
    });
  };

  return {
    requests: page.requests,
    counts: page.counts,
    hasMore: page.nextCursor !== null,
    filters,
    filtersActive: areFiltersActive(filters),
    loading,
    listError,
    selected,
    panel,
    showDetail,
    busy,
    error,
    changeFilters,
    loadMore: () => load(filters, { append: true }),
    reload,
    togglePanel: (next: Panel) => setPanel((current) => (current === next ? "none" : next)),
    closePanel: () => setPanel("none"),
    select: (request: BookingRequest) => {
      setSelected(request);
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
          close();
          if (!result.ok) setError(GONE);
          await reload();
        } catch {
          setError(FAILED);
        }
      });
    },
  };
}
