import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SectionHeading({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn("m-0 text-[clamp(42px,4.6vw,62px)] leading-[1.2] font-semibold text-balance", className)}>
      {children}
    </h2>
  );
}
