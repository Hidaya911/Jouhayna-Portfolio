import { StatusLeaf } from "@/components/icons/leaves";
import { inputClass } from "@/components/ui/fields";
import { cn } from "@/lib/cn";
import { STATUS_FILTERS, STATUS_LABEL, type StatusFilter } from "@/lib/requests";
import type { BookingRequest } from "@/lib/types";

type RequestListProps = {
  requests: BookingRequest[];
  selectedId: string | null;
  filter: StatusFilter;
  query: string;
  countFor: (filter: StatusFilter) => number;
  onFilter: (filter: StatusFilter) => void;
  onQuery: (query: string) => void;
  onSelect: (id: string) => void;
  className?: string;
};

export function RequestList({
  requests,
  selectedId,
  filter,
  query,
  countFor,
  onFilter,
  onQuery,
  onSelect,
  className,
}: RequestListProps) {
  return (
    <section aria-label="قائمة الطلبات" className={cn("flex-[1_1_400px]", className)}>
      <h1 className="text-[clamp(42px,3.8vw,52px)] leading-[1.2] font-semibold">طلبات الحجز</h1>
      <p className="mt-0.5 mb-5 text-[21px]">الطلبات الواردة من استمارة الحجز، الأحدث أولًا.</p>

      <div role="group" aria-label="تصفية الطلبات" className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map(({ value, label }) => {
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => onFilter(value)}
              className={cn(
                "min-h-[46px] cursor-pointer rounded-xl px-[13px] text-[22px] font-medium transition-colors",
                active ? "bg-brand-dark text-white" : "bg-paper text-ink hover:bg-white",
              )}
            >
              {label} {countFor(value)}
            </button>
          );
        })}
      </div>

      <label htmlFor="requests-search" className="mt-[18px] block text-[21px] font-semibold">
        بحث بالاسم
        <input
          id="requests-search"
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          autoComplete="off"
          className={cn(inputClass, "mt-1 min-h-[50px]")}
        />
      </label>

      <ul className="mt-[18px] border-t-[1.5px] border-line">
        {requests.map((request) => {
          const active = request.id === selectedId;
          return (
            <li key={request.id} className="border-b-[1.5px] border-line">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(request.id)}
                className={cn(
                  "box-border flex min-h-[88px] w-full cursor-pointer items-center gap-3.5 px-3.5 py-3 text-right transition-colors hover:bg-paper",
                  active && "bg-paper",
                )}
              >
                <StatusLeaf status={request.status} className="size-[38px]" />
                <span className="flex flex-1 flex-col">
                  <span className="text-[26px] leading-[1.3] font-semibold">{request.name}</span>
                  <span className="text-[21px] leading-[1.35]">
                    {request.status === "accepted" ? request.slot : request.packageTitle}
                  </span>
                </span>
                <span className="flex flex-none flex-col items-end text-[20px] leading-[1.4]">
                  <span className="font-semibold">{STATUS_LABEL[request.status]}</span>
                  <span>{request.receivedAt}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {requests.length === 0 && (
        <p className="my-7 text-[24px]">{countFor("all") === 0 ? "لا توجد طلبات بعد." : "لا توجد طلبات هنا."}</p>
      )}
    </section>
  );
}
