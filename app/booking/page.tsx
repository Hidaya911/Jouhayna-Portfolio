import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookingForm } from "@/components/booking/BookingForm";
import { SwayingPlant } from "@/components/icons/leaves";
import { MonogramLink } from "@/components/Logo";
import { Container } from "@/components/ui/Container";
import { PACKAGES } from "@/lib/data/packages";

export const metadata: Metadata = {
  title: "استمارة الاستشارة النفسية | جهينة مسلم",
};

export default function BookingPage({ searchParams }: PageProps<"/booking">) {
  return (
    <>
      <header>
        <Container className="flex items-center justify-between gap-5 py-4">
          <MonogramLink />
          <Link href="/" className="py-2.5 text-[23px] font-medium underline underline-offset-[7px] hover:text-brand">
            العودة إلى الرئيسية
          </Link>
        </Container>
      </header>

      <Container as="main" className="flex flex-wrap items-start gap-x-16 gap-y-8 pt-6 pb-24">
        <div className="flex-[1_1_320px] pt-3.5 tablet:pt-12">
          <h1 className="text-[clamp(44px,4.8vw,66px)] leading-[1.14] font-semibold text-balance">
            استمارة الاستشارة النفسية
          </h1>
          <p className="mt-5 max-w-[34ch] text-[25px] leading-[1.6]">
            أهلًا وسهلًا بك. هذه الاستمارة هي خطوة أولى في رحلة فهمك لنفسك. تهدف أسئلتها إلى مساعدتي على تكوين فهم أولي
            لحالتك، وتقديم علاج نفسي آمن، إنساني، ومناسب لك، مع احترام كامل لخصوصيتك وحدودك.
          </p>
          <SwayingPlant className="mt-10 hidden tablet:block" />
        </div>

        {/* The query string is only known per request; until it arrives the form shows with no package chosen. */}
        <Suspense fallback={<BookingForm />}>
          <PreselectedBookingForm searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

/** Opens the form with the package picked on the home page (`/booking?package=2`). */
async function PreselectedBookingForm({ searchParams }: Pick<PageProps<"/booking">, "searchParams">) {
  const { package: chosen } = await searchParams;
  const valid = PACKAGES.some((p) => String(p.id) === chosen);
  return <BookingForm initialPackage={valid ? String(chosen) : undefined} />;
}
