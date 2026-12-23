import { PlanSprig } from "@/components/icons/leaves";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PACKAGES } from "@/lib/data/packages";
import { SectionHeading } from "./SectionHeading";

/** Sprig leaves per package id: one for each session. */
const LEAVES = { 1: 1, 2: 3, 3: 6 } as const;

export function Pricing() {
  return (
    <section id="prices">
      <Container className="pt-[92px] pb-[100px]">
        <SectionHeading>الجلسات والأسعار</SectionHeading>

        <ul className="mt-10 grid grid-cols-1 divide-y-[1.5px] divide-line overflow-hidden rounded-[28px] bg-paper md:grid-cols-3 md:divide-x-[1.5px] md:divide-y-0">
          {PACKAGES.map((plan) => (
            <li
              key={plan.id}
              className="box-border flex flex-col items-start px-[clamp(22px,2.6vw,38px)] pt-9 pb-[38px]"
            >
              <PlanSprig leaves={LEAVES[plan.id]} />
              <h3 className="mt-[22px] text-[33px] leading-[1.25] font-semibold">{plan.title}</h3>
              <p dir="ltr" lang="en" className="latin mt-0.5 text-[16px]">
                {plan.titleEn}
              </p>
              <p className="mt-[22px] flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-brand">
                <span className="latin text-[60px] leading-none font-semibold">{plan.priceAed}</span>
                <span className="text-[27px] font-medium">درهم</span>
              </p>
              <p dir="ltr" className="latin mt-2 text-[30px] leading-[1.2] font-semibold">
                {plan.priceUsd}
              </p>
              <p className="mt-3.5 mb-[26px] flex-1 text-[22px] leading-normal">
                {plan.detail} {plan.detailUsd && <span dir="ltr">{plan.detailUsd}</span>}
              </p>
              <ButtonLink href={`/booking?package=${plan.id}`} className="min-h-[54px] w-full text-[23px]">
                {plan.cta}
              </ButtonLink>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
