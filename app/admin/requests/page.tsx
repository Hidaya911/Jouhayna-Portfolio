import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminLoading } from "@/components/admin/AdminLoading";
import { RequestsDashboard } from "@/components/admin/requests/RequestsDashboard";
import { requireAdmin } from "@/lib/auth/session";
import { DEFAULT_FILTERS } from "@/lib/requests";
import { listRequests } from "@/lib/server/request-list";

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
  // Per request only: never query the database while building the static shell.
  await connection();
  // Read-only, so the list loads alongside the session check; it is only
  // rendered if the check passes (requireAdmin redirects otherwise).
  const [, page] = await Promise.all([requireAdmin(), listRequests(DEFAULT_FILTERS)]);
  return <RequestsDashboard initialPage={page} />;
}
