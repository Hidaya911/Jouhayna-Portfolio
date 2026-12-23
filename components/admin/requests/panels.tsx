"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/fields";

const panelClass = "mt-6 animate-reveal rounded-[20px] bg-cream p-6";

type Slot = { date: string; time: string };

type AcceptPanelProps = {
  preferredTime: string;
  /** The current appointment, when changing one. */
  initial?: Slot;
  busy: boolean;
  onConfirm: (slot: Slot) => void;
  onCancel: () => void;
};

export function AcceptPanel({ preferredTime, initial, busy, onConfirm, onCancel }: AcceptPanelProps) {
  const [date, setDate] = useState(initial?.date ?? "");
  const [time, setTime] = useState(initial?.time ?? "");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm({ date, time });
  };

  return (
    <form onSubmit={handleSubmit} className={panelClass}>
      <h3 className="mb-1 text-[28px] leading-[1.3] font-semibold">موعد الجلسة</h3>
      <p className="mb-1 text-[22px] leading-normal">الوقت الذي يفضله العميل: {preferredTime}</p>
      <p className="mb-4 text-[20px] leading-normal">الوقت بتوقيت الإمارات.</p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-4">
        <TextField id="slot-day" label="اليوم" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        <TextField id="slot-hour" label="الساعة" type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit" disabled={busy} className="min-h-[54px] px-[30px] text-[23px] disabled:opacity-60">
          {busy ? "جارٍ الحفظ…" : "تأكيد الموعد"}
        </Button>
        <Button variant="outline" onClick={onCancel} className="min-h-[54px] px-6 text-[23px]">
          إلغاء
        </Button>
      </div>
    </form>
  );
}

type DeletePanelProps = { name: string; busy: boolean; onConfirm: () => void; onCancel: () => void };

export function DeletePanel({ name, busy, onConfirm, onCancel }: DeletePanelProps) {
  return (
    <div role="alert" className={panelClass}>
      <h3 className="mb-1 text-[28px] leading-[1.3] font-semibold">حذف طلب {name}؟</h3>
      <p className="mb-[18px] text-[22px] leading-normal">ستُحذف كل إجابات الاستمارة نهائيًا، ولا يمكن استعادتها.</p>
      <div className="flex flex-wrap gap-3">
        <Button variant="danger" onClick={onConfirm} disabled={busy} className="min-h-[54px] px-[30px] text-[23px] disabled:opacity-60">
          حذف الطلب
        </Button>
        <Button variant="outline" onClick={onCancel} className="min-h-[54px] px-6 text-[23px]">
          إلغاء
        </Button>
      </div>
    </div>
  );
}
