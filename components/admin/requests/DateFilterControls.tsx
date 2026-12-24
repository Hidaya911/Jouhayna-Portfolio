"use client";

import { inputClass } from "@/components/ui/fields";
import { cn } from "@/lib/cn";
import { DATE_BASIS_OPTIONS, isDateFilterActive, NO_DATE_FILTER, type DateFilter } from "@/lib/requests";
import { addDays, toClinicInputs } from "@/lib/time";

type DateFilterControlsProps = {
  value: DateFilter;
  onChange: (change: Partial<DateFilter>) => void;
};

const chipClass =
  "min-h-10 cursor-pointer rounded-full border-[1.5px] px-4 text-[19px] font-medium transition-colors";

export function DateFilterControls({ value, onChange }: DateFilterControlsProps) {
  const active = isDateFilterActive(value);
  const today = () => toClinicInputs(new Date()).date;

  // Sessions are usually looked up ahead, requests back in time.
  const presets =
    value.basis === "session"
      ? [
          { label: "اليوم", range: () => ({ from: today(), to: today() }) },
          { label: "الأيام السبعة القادمة", range: () => ({ from: today(), to: addDays(today(), 6) }) },
        ]
      : [
          { label: "اليوم", range: () => ({ from: today(), to: today() }) },
          { label: "آخر سبعة أيام", range: () => ({ from: addDays(today(), -6), to: today() }) },
        ];
  const isPreset = (range: { from: string; to: string }) => value.from === range.from && value.to === range.to;

  return (
    <section aria-labelledby="date-filter-title" className="mt-[18px] rounded-[20px] bg-paper p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 id="date-filter-title" className="text-[21px] font-semibold">
          التصفية حسب التاريخ
        </h2>

        {/* Segmented switch: which date the range applies to. */}
        <div role="group" aria-label="نوع التاريخ" className="inline-flex rounded-full bg-cream p-1">
          {DATE_BASIS_OPTIONS.map((option) => {
            const pressed = value.basis === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={pressed}
                onClick={() => onChange({ basis: option.value })}
                className={cn(
                  "min-h-9 cursor-pointer rounded-full px-4 text-[19px] font-medium whitespace-nowrap transition-colors",
                  pressed ? "bg-brand-dark text-white shadow-sm" : "text-ink hover:bg-white/70",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <label htmlFor="date-from" className="block text-[19px] font-medium">
          من
          <input
            id="date-from"
            type="date"
            value={value.from}
            max={value.to || undefined}
            onChange={(e) => onChange({ from: e.target.value })}
            className={cn(inputClass, "mt-1 min-h-12 px-3 text-[20px]")}
          />
        </label>
        <label htmlFor="date-to" className="block text-[19px] font-medium">
          إلى
          <input
            id="date-to"
            type="date"
            value={value.to}
            min={value.from || undefined}
            onChange={(e) => onChange({ to: e.target.value })}
            className={cn(inputClass, "mt-1 min-h-12 px-3 text-[20px]")}
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {presets.map((preset) => {
          const on = isPreset(preset.range());
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(preset.range())}
              className={cn(
                chipClass,
                on ? "border-brand bg-cream text-brand-text" : "border-field bg-white text-ink hover:bg-cream",
              )}
            >
              {preset.label}
            </button>
          );
        })}
        {active && (
          <button
            type="button"
            onClick={() => onChange({ from: NO_DATE_FILTER.from, to: NO_DATE_FILTER.to })}
            className="ms-auto min-h-10 cursor-pointer px-2 text-[19px] font-semibold text-brand-text underline underline-offset-[6px]"
          >
            مسح التاريخ
          </button>
        )}
      </div>

      {active && value.basis === "session" && (
        <p className="mt-3 border-t-[1.5px] border-line pt-3 text-[18px] leading-normal">
          تظهر الطلبات المقبولة ذات المواعيد فقط، مرتبة من الأقرب.
        </p>
      )}
    </section>
  );
}
