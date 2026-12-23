import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { RequestsDashboard } from "@/components/admin/requests/RequestsDashboard";
import { requireAdmin } from "@/lib/auth/session";
import { listRequests } from "@/lib/server/bookings";

export const metadata: Metadata = {
  title: "طلبات الحجز | جهينة مسلم",
};

export default function RequestsPage() {
  return (
    <>
      <AdminHeader active="requests" />
      <Suspense fallback={<AdminLoading />}>
        <Requests />
      </Suspense>
    </>
  );
}

async function Requests() {
  await requireAdmin();
  const requests = await listRequests();
  return <RequestsDashboard initialRequests={requests} />;
}
