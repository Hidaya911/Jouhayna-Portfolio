import Link from "next/link";
import { WhiteLogo } from "@/components/Logo";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import { LogoutButton } from "./LogoutButton";

const ADMIN_LINKS = [
  { href: "/admin/requests", label: "طلبات الحجز", id: "requests" },
  { href: "/admin/settings", label: "الإعدادات", id: "settings" },
] as const;

type AdminSection = (typeof ADMIN_LINKS)[number]["id"];

export function AdminHeader({ active }: { active: AdminSection }) {
  return (
    <header className="bg-brand-dark text-white">
      <Container wide className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-3.5">
        <Link href="/admin/requests" aria-label="طلبات الحجز" className="block">
          <WhiteLogo width={132} className="w-[110px] md:w-[132px]" />
        </Link>

        <nav aria-label="لوحة الإدارة" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[20px] md:gap-x-8 md:text-[23px]">
          {ADMIN_LINKS.map((link) => {
            const current = link.id === active;
            return (
              <Link
                key={link.id}
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "border-b-2 py-2 transition-colors",
                  current ? "border-line font-semibold" : "border-transparent hover:border-white/50",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <LogoutButton />
        </nav>
      </Container>
    </header>
  );
}
