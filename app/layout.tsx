import type { Metadata } from "next";
import { Fraunces, Markazi_Text } from "next/font/google";
import "./globals.css";

const markazi = Markazi_Text({
  variable: "--font-markazi",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
});

export const metadata: Metadata = {
  title: "جهينة مسلم | أخصائية نفسية عيادية",
  description:
    "علاج نفسي آمن، إنساني، ومناسب لك، مع احترام كامل لخصوصيتك وحدودك.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={`${markazi.variable} ${fraunces.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
