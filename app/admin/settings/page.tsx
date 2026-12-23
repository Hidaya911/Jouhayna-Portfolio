import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { PasswordForm } from "@/components/admin/settings/PasswordForm";
import { ProfileForm } from "@/components/admin/settings/ProfileForm";
import { Container } from "@/components/ui/Container";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "الإعدادات | جهينة مسلم",
};

export default function SettingsPage() {
  return (
    <>
      <AdminHeader active="settings" />
      <Suspense fallback={<AdminLoading />}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  const profile = await requireAdmin();

  return (
    <Container as="main" wide className="pt-[34px] pb-[70px]">
      <h1 className="text-[clamp(42px,3.8vw,52px)] leading-[1.2] font-semibold">الإعدادات</h1>
      <p className="mt-0.5 mb-8 text-[22px]">إدارة ملفك الشخصي وكلمة المرور.</p>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <ProfileForm initialProfile={profile} />
        <PasswordForm />
      </div>
    </Container>
  );
}
