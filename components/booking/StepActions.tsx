import { Button } from "@/components/ui/Button";

type StepActionsProps = {
  onBack?: () => void;
  submitLabel?: string;
  busy?: boolean;
};

export function StepActions({ onBack, submitLabel = "التالي", busy }: StepActionsProps) {
  return (
    <div className="mt-1.5 flex gap-3.5">
      {onBack && (
        <Button variant="outline" onClick={onBack} className="min-h-[58px] px-7 text-[24px]">
          السابق
        </Button>
      )}
      <Button type="submit" disabled={busy} className="min-h-[58px] flex-1 text-[25px] disabled:opacity-70">
        {submitLabel}
      </Button>
    </div>
  );
}
