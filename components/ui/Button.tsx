import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "danger";

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-[14px] font-semibold no-underline cursor-pointer transition-colors";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark hover:text-white",
  outline: "border-2 border-brand bg-transparent text-brand-text hover:bg-cream",
  danger: "bg-danger text-white hover:bg-[#7f2718]",
};

export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant };

export function ButtonLink({ variant, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
