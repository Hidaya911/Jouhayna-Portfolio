"use client";

import { useState } from "react";
import { signOut } from "@/lib/actions/auth";

export function LogoutButton() {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    setBusy(true);
    try {
      await signOut();
    } finally {
      // A full page load, not a client navigation: Next keeps visited admin pages
      // mounted in the background, and none of that private state may survive sign-out.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is intended (see the Next.js "Preserving UI state" guide).
      window.location.href = "/admin";
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className="cursor-pointer py-2 underline underline-offset-[7px] hover:text-line disabled:opacity-70"
    >
      تسجيل الخروج
    </button>
  );
}
