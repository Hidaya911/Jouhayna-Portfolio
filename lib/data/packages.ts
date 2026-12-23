import type { SessionPackage } from "@/lib/types";

export const PACKAGES: SessionPackage[] = [
  {
    id: 1,
    title: "الجلسة الفردية",
    titleEn: "Individual Session",
    shortTitle: "جلسة فردية",
    priceAed: "250",
    priceUsd: "$68",
    detail: "جلسة واحدة",
    cta: "احجز جلسة فردية",
  },
  {
    id: 2,
    title: "باقة 3 جلسات",
    titleEn: "3-Session Package",
    shortTitle: "3 جلسات",
    priceAed: "600",
    priceUsd: "$163",
    detail: "200 درهم للجلسة الواحدة",
    detailUsd: "($54.45)",
    cta: "احجز باقة 3 جلسات",
  },
  {
    id: 3,
    title: "باقة 6 جلسات",
    titleEn: "6-Session Package",
    shortTitle: "6 جلسات",
    priceAed: "1,100",
    priceUsd: "$300",
    detail: "183.33 درهم للجلسة الواحدة",
    detailUsd: "($50)",
    cta: "احجز باقة 6 جلسات",
  },
];
