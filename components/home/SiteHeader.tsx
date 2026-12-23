"use client";

import Link from "next/link";
import { useState } from "react";
import { MonogramLink } from "@/components/Logo";
import { Container } from "@/components/ui/Container";
import { NAV_LINKS } from "@/lib/data/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header>
      <Container className="flex items-center justify-between gap-5 py-4">
        <MonogramLink href="#top" />

        <nav aria-label="أقسام الصفحة" className="hidden items-center gap-[38px] text-[24px] font-medium tablet:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="py-2 transition-colors hover:text-brand">
              {link.label}
            </a>
          ))}
        </nav>

        <Link
          href="/admin"
          className="hidden min-h-12 items-center rounded-[14px] border-2 border-brand px-[22px] text-[22px] font-semibold transition-colors hover:bg-paper tablet:inline-flex"
        >
          دخول الإدارة
        </Link>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
          className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 px-1 text-[23px] font-semibold tablet:hidden"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[26px]">
            <path
              d={open ? "M5 5L19 19M19 5L5 19" : "M3 6H21M3 12H21M3 18H21"}
              stroke="#1c7e4d"
              strokeWidth={2.4}
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          {open ? "إغلاق" : "القائمة"}
        </button>
      </Container>

      {open && (
        <Container
          as="nav"
          id="mobile-menu"
          aria-label="القائمة"
          className="flex animate-reveal flex-col pb-3.5 text-[26px] font-medium tablet:hidden"
        >
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={close} className="border-b-[1.5px] border-line py-3">
              {link.label}
            </a>
          ))}
          <Link href="/admin" className="py-3 font-semibold">
            دخول الإدارة
          </Link>
        </Container>
      )}
    </header>
  );
}
