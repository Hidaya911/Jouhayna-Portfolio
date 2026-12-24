"use client";

import { useState } from "react";
import { SocialIcon } from "@/components/icons/social";
import { buttonClass } from "@/components/ui/Button";
import { prepareWhatsAppMessage } from "@/lib/actions/whatsapp";
import { cn } from "@/lib/cn";

type WhatsAppButtonProps = {
  requestId: string;
  phone: string;
  contacted: boolean;
  /** Called once WhatsApp opens, to mark the request as contacted. */
  onOpened: () => void;
  className?: string;
};

/**
 * Opens the client's WhatsApp chat with a drafted message already typed.
 * The message is prepared on the server (lib/server/whatsapp-draft.ts).
 */
export function WhatsAppButton({ requestId, phone, contacted, onOpened, className }: WhatsAppButtonProps) {
  const [preparing, setPreparing] = useState(false);

  const handleClick = async () => {
    // Open the tab right away: browsers block tabs opened after waiting for the server.
    const tab = window.open("", "_blank");
    setPreparing(true);

    // Without a draft (e.g. the network failed), still open the chat, just empty.
    let url = `https://wa.me/${phone.replace(/\D/g, "")}`;
    try {
      const result = await prepareWhatsAppMessage(requestId);
      if (result.ok) url = result.url;
    } catch {
      // Keep the plain chat link.
    } finally {
      setPreparing(false);
    }

    if (tab) {
      tab.opener = null; // the WhatsApp page gets no access back to the admin page
      tab.location.href = url;
    } else {
      window.location.href = url; // the tab was blocked (some phones): open here instead
    }
    if (!contacted) onOpened();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={preparing}
      aria-busy={preparing}
      className={cn(buttonClass("primary", "min-h-[54px] px-[22px] text-[23px] disabled:opacity-80"), className)}
    >
      <SocialIcon kind="whatsapp" color="#ffffff" className="size-6 flex-none" />
      {preparing ? "جارٍ تجهيز الرسالة…" : contacted ? "مراسلة مجددًا" : "تواصل عبر واتساب"}
    </button>
  );
}
