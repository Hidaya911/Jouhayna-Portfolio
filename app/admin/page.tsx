import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { WhiteLogo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "دخول الإدارة | جهينة مسلم",
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen flex-wrap">
      <div className="box-border flex flex-[1_1_400px] items-center justify-center px-[clamp(20px,5vw,80px)] py-12">
        <div className="w-full max-w-[440px]">
          <h1 className="text-[clamp(42px,4.4vw,58px)] leading-[1.15] font-semibold">أهلًا جهينة</h1>
          <p className="mt-2.5 mb-[34px] text-[25px] leading-normal">سجّلي الدخول لمراجعة طلبات الحجز.</p>
          <LoginForm />
          <p className="mt-1.5 text-center">
            <Link href="/" className="inline-block p-2 text-[22px] underline underline-offset-[7px] hover:text-brand">
              العودة إلى الموقع
            </Link>
          </p>
        </div>
      </div>

      <div className="flex min-h-[210px] flex-[1_1_400px] animate-fade-in items-center justify-center bg-brand-dark">
        <WhiteLogo width={340} className="w-[190px] md:w-[min(340px,70%)]" />
      </div>
    </main>
  );
}
