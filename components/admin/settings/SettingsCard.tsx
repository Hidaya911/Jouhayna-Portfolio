import type { ReactNode } from "react";

type SettingsCardProps = { title: string; description: string; children: ReactNode };

export function SettingsCard({ title, description, children }: SettingsCardProps) {
  return (
    <section
      aria-label={title}
      className="box-border animate-reveal rounded-[28px] bg-paper p-[clamp(22px,3vw,44px)]"
    >
      <h2 className="text-[clamp(30px,2.8vw,36px)] leading-[1.2] font-semibold">{title}</h2>
      <p className="mt-1 mb-7 text-[22px] leading-normal">{description}</p>
      {children}
    </section>
  );
}

/** Short confirmation or error shown under a form after it is sent. */
export function FormMessage({ tone, children }: { tone: "success" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "animate-reveal text-[22px] font-semibold text-danger"
          : "animate-reveal text-[22px] font-semibold text-brand"
      }
    >
      {children}
    </p>
  );
}
