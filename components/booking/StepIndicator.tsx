import { StepLeaf } from "@/components/icons/leaves";
import { cn } from "@/lib/cn";

export const STEP_LABELS = ["معلوماتك", "صحتك", "الموعد"] as const;

/** Three leaves that fill in as the client moves through the form. */
export function StepIndicator({ current }: { current: number }) {
  return (
    <ol aria-label="مراحل الاستمارة" className="mb-9 flex gap-2">
      {STEP_LABELS.map((label, i) => {
        const step = i + 1;
        return (
          <li
            key={label}
            aria-current={step === current ? "step" : undefined}
            className="flex flex-[1_1_0] flex-col items-center gap-0.5 text-center text-[21px] leading-[1.3]"
          >
            <StepLeaf reached={current >= step} />
            <span className={cn(step === current ? "font-semibold" : "font-normal")}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
