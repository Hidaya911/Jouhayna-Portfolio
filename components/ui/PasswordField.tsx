"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { inputClass, labelClass } from "./fields";

type PasswordFieldProps = Omit<ComponentProps<"input">, "type"> & {
  id: string;
  label: string;
  hint?: ReactNode;
};

/** Password input with a show / hide toggle. */
export function PasswordField({ id, label, hint, className, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        <button
          type="button"
          aria-controls={id}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
          className="min-h-11 cursor-pointer px-1 text-[21px] font-medium text-brand-text hover:underline"
        >
          {visible ? "إخفاء" : "إظهار"}
        </button>
      </div>
      <input
        id={id}
        type={visible ? "text" : "password"}
        dir="ltr"
        className={cn(inputClass, "mt-0 text-left", className)}
        {...props}
      />
      {hint}
    </div>
  );
}
