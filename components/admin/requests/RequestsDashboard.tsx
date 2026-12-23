"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import type { BookingRequest } from "@/lib/types";
import { RequestDetail } from "./RequestDetail";
import { RequestList } from "./RequestList";
import { useRequests } from "./useRequests";

export function RequestsDashboard({ initialRequests }: { initialRequests: BookingRequest[] }) {
  const state = useRequests(initialRequests);
  const { selected, showDetail } = state;
  const router = useRouter();

  // New bookings arrive while the page is open: fetch the list again when the admin returns to the tab.
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);

  return (
    <Container as="main" wide className="flex items-start gap-8 pt-[34px] pb-[70px]">
      {/* Below the tablet breakpoint only one pane shows at a time. */}
      <RequestList
        requests={state.visible}
        selectedId={selected?.id ?? null}
        filter={state.filter}
        query={state.query}
        countFor={state.countFor}
        onFilter={state.setFilter}
        onQuery={state.setQuery}
        onSelect={(id) => {
          state.select(id);
          if (window.matchMedia("(max-width: 56rem)").matches) window.scrollTo(0, 0);
        }}
        className={cn(showDetail && "max-tablet:hidden")}
      />

      <section
        aria-label="تفاصيل الطلب"
        className={cn(
          "box-border min-h-[420px] flex-[2_1_640px] rounded-[28px] bg-paper p-[clamp(20px,3vw,44px)]",
          !showDetail && "max-tablet:hidden",
        )}
      >
        <Button variant="outline" onClick={state.backToList} className="mb-5 min-h-12 px-6 text-[23px] tablet:hidden">
          كل الطلبات
        </Button>

        {selected ? (
          <RequestDetail
            key={selected.id}
            request={selected}
            panel={state.panel}
            onTogglePanel={state.togglePanel}
            onClosePanel={state.closePanel}
            onContact={state.markContacted}
            onAccept={state.accept}
            onReject={state.reject}
            onDelete={state.remove}
            busy={state.busy}
            error={state.error}
          />
        ) : (
          <>
            {state.error && (
              <p role="alert" className="mb-4 text-[23px] font-semibold text-danger">
                {state.error}
              </p>
            )}
            <p className="text-[26px]">اختاري طلبًا من القائمة لقراءة تفاصيله.</p>
          </>
        )}
      </section>
    </Container>
  );
}
