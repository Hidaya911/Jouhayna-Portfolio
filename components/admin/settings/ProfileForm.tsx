"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/fields";
import { updateProfile } from "@/lib/actions/settings";
import { IMAGES } from "@/lib/data/site";
import type { AdminProfile } from "@/lib/types";
import { FormMessage, SettingsCard } from "./SettingsCard";

export function ProfileForm({ initialProfile }: { initialProfile: AdminProfile }) {
  const [saved, setSaved] = useState(initialProfile);
  const [draft, setDraft] = useState(initialProfile);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const changed = draft.name !== saved.name || draft.email !== saved.email;

  const edit = (change: Partial<AdminProfile>) => {
    setDraft((d) => ({ ...d, ...change }));
    setMessage(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await updateProfile(draft);
      if (result.ok) {
        setSaved(result.profile);
        setDraft(result.profile);
        setMessage({ tone: "success", text: "تم حفظ التغييرات." });
      } else {
        setMessage({ tone: "error", text: "تحققي من الاسم والبريد الإلكتروني." });
      }
    } catch {
      setMessage({ tone: "error", text: "تعذّر حفظ التغييرات. حاولي مرة أخرى." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsCard title="الملف الشخصي" description="الاسم، والبريد الإلكتروني الذي تستخدمينه لتسجيل الدخول.">
      <div className="mb-7 flex items-center gap-5">
        <Image
          src={IMAGES.portrait}
          alt=""
          width={96}
          height={96}
          className="size-24 flex-none rounded-full object-cover object-[50%_15%] ring-4 ring-line"
        />
        <div className="min-w-0">
          <p className="text-[28px] leading-[1.25] font-semibold">{saved.name}</p>
          <p dir="ltr" className="truncate text-right text-[21px]">
            {saved.email}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <TextField
          id="profile-name"
          label="الاسم"
          autoComplete="name"
          required
          value={draft.name}
          onChange={(e) => edit({ name: e.target.value })}
        />
        <TextField
          id="profile-email"
          label="البريد الإلكتروني"
          type="email"
          dir="ltr"
          autoComplete="email"
          required
          className="text-left"
          value={draft.email}
          onChange={(e) => edit({ email: e.target.value })}
        />

        {message && <FormMessage tone={message.tone}>{message.text}</FormMessage>}

        <Button type="submit" disabled={!changed || busy} className="min-h-[56px] self-start px-8 text-[24px] disabled:cursor-not-allowed disabled:opacity-60">
          حفظ التغييرات
        </Button>
      </form>
    </SettingsCard>
  );
}
