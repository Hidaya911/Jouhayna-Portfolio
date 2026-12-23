import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/cn";

type ContainerProps<T extends ElementType> = {
  as?: T;
  wide?: boolean;
} & ComponentProps<T>;

/** Centered page column with the site's side gutters. */
export function Container<T extends ElementType = "div">({
  as,
  wide,
  className,
  ...props
}: ContainerProps<T>) {
  const Tag = as ?? "div";
  return (
    <Tag
      className={cn(
        "mx-auto box-border px-[clamp(20px,4vw,48px)]",
        wide ? "max-w-[1360px]" : "max-w-[1240px]",
        className,
      )}
      {...props}
    />
  );
}
