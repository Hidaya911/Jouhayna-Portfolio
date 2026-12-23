import type { ChangeEvent, ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const labelClass = "block text-[24px] font-semibold leading-[1.4]";

export const inputClass =
  "mt-2 box-border block min-h-14 w-full rounded-xl border-[1.5px] border-field bg-white px-4 py-2.5 font-[inherit] text-[23px] leading-normal text-ink";

type FieldShellProps = {
  label: ReactNode;
  hint?: string;
  optional?: boolean;
};

function FieldLabel({ label, hint, optional }: FieldShellProps) {
  return (
    <>
      {label}
      {optional && (
        <span aria-hidden="true" className="text-[20px] font-normal">
          {" "}
          (اختياري)
        </span>
      )}
      {hint && <span className="block text-[21px] font-normal">{hint}</span>}
    </>
  );
}

type TextFieldProps = FieldShellProps & ComponentProps<"input">;

export function TextField({ label, hint, optional, id, className, ...props }: TextFieldProps) {
  return (
    <label htmlFor={id} className={labelClass}>
      <FieldLabel label={label} hint={hint} optional={optional} />
      <input id={id} type="text" className={cn(inputClass, className)} {...props} />
    </label>
  );
}

type TextAreaFieldProps = FieldShellProps & ComponentProps<"textarea">;

export function TextAreaField({ label, hint, optional, id, className, ...props }: TextAreaFieldProps) {
  return (
    <label htmlFor={id} className={labelClass}>
      <FieldLabel label={label} hint={hint} optional={optional} />
      <textarea id={id} rows={3} className={cn(inputClass, "resize-y", className)} {...props} />
    </label>
  );
}

export type RadioOption = { value: string; label: ReactNode };

type RadioGroupProps = {
  legend: string;
  name: string;
  options: readonly RadioOption[];
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  /** Minimum width of each option before they wrap. */
  optionWidth?: "sm" | "md" | "lg";
};

const optionWidths = {
  sm: "basis-[110px]",
  md: "basis-[160px]",
  lg: "basis-[190px]",
};

export function RadioGroup({
  legend,
  name,
  options,
  value,
  onChange,
  required = true,
  optionWidth = "sm",
}: RadioGroupProps) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className={cn(labelClass, "mb-2 p-0")}>{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              optionWidths[optionWidth],
              "flex min-h-14 grow cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-field bg-white px-4 py-2 text-[23px] leading-[1.35] transition-colors",
              "has-checked:border-brand has-checked:bg-cream has-checked:shadow-[inset_0_0_0_1px_var(--color-brand)]",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              required={required}
              className="m-0 size-[22px] flex-none accent-brand"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const YES_NO_OPTIONS: readonly RadioOption[] = [
  { value: "yes", label: "نعم" },
  { value: "no", label: "لا" },
];
