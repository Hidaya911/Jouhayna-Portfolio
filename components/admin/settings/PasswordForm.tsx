"use client";

import { useState, type FormEvent } from "react";
import { StepLeaf } from "@/components/icons/leaves";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { changePassword, type PasswordChangeError } from "@/lib/actions/settings";
import { FormMessage, SettingsCard } from "./SettingsCard";

const MIN_LENGTH = 8;

const ERRORS: Record<PasswordChangeError, string> = {
  "wrong-current": "كلمة المرور الحالية غير صحيحة.",
  invalid: `يجب أن تتكون كلمة المرور الجديدة من ${MIN_LENGTH} إلى 128 حرفًا، وأن تختلف عن الحالية.`,
  "too-many": "محاولات كثيرة. يرجى الانتظار 15 دقيقة ثم المحاولة مجددًا.",
};

const STRENGTH_LABELS = ["", "ضعيفة", "متوسطة", "قوية"] as const;

/** 0 = empty or too short, 3 = strong. */
function passwordStrength(password: string): number {
  if (password.length < MIN_LENGTH) return password ? 1 : 0;
  const mixed = /\d/.test(password) && /\p{L}/u.test(password);
  const long = password.length >= 12 || /[^\p{L}\d]/u.test(password);
  return 1 + Number(mixed) + Number(mixed && long);
}

/** Three leaves that fill in as the password gets stronger. */
function StrengthMeter({ password }: { password: string }) {
  const strength = passwordStrength(password);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-0.5" aria-live="polite">
      <span className="flex [&_svg]:h-8 [&_svg]:w-10">
        {[1, 2, 3].map((level) => (
          <StepLeaf key={level} reached={strength >= level} />
        ))}
      </span>
      <span className="ms-2 text-[20px]">
        {strength ? `قوة كلمة المرور: ${STRENGTH_LABELS[strength]}` : `${MIN_LENGTH} أحرف على الأقل`}
      </span>
    </div>
  );
}

type Message = { tone: "success" | "error"; text: string } | null;

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const mismatch = confirm.length > 0 && confirm !== next;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (next.length < MIN_LENGTH) {
      return setMessage({ tone: "error", text: `يجب أن تتكون كلمة المرور الجديدة من ${MIN_LENGTH} أحرف على الأقل.` });
    }
    if (next !== confirm) {
      return setMessage({ tone: "error", text: "كلمتا المرور الجديدتان غير متطابقتين." });
    }
    if (next === current) {
      return setMessage({ tone: "error", text: "اختاري كلمة مرور مختلفة عن الحالية." });
    }

    setBusy(true);
    try {
      const result = await changePassword(current, next);
      if (!result.ok) {
        setMessage({ tone: "error", text: ERRORS[result.error] });
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      setMessage({ tone: "success", text: "تم تغيير كلمة المرور بنجاح. تم تسجيل الخروج من الأجهزة الأخرى." });
    } catch {
      setMessage({ tone: "error", text: "تعذّر تغيير كلمة المرور. حاولي مرة أخرى." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsCard title="تغيير كلمة المرور" description="استخدمي كلمة مرور قوية لا تستخدمينها في مواقع أخرى.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <PasswordField
          id="password-current"
          label="كلمة المرور الحالية"
          autoComplete="current-password"
          required
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <PasswordField
          id="password-new"
          label="كلمة المرور الجديدة"
          autoComplete="new-password"
          required
          maxLength={128}
          value={next}
          onChange={(e) => {
            setNext(e.target.value);
            setMessage(null);
          }}
          hint={<StrengthMeter password={next} />}
        />
        <PasswordField
          id="password-confirm"
          label="تأكيد كلمة المرور الجديدة"
          autoComplete="new-password"
          required
          aria-invalid={mismatch}
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            setMessage(null);
          }}
          className={mismatch ? "border-danger!" : undefined}
          hint={mismatch && <p className="mt-1.5 text-[20px] text-danger">غير مطابقة لكلمة المرور الجديدة.</p>}
        />

        {message && <FormMessage tone={message.tone}>{message.text}</FormMessage>}

        <Button type="submit" disabled={busy} className="min-h-[56px] self-start px-8 text-[24px] disabled:opacity-60">
          تغيير كلمة المرور
        </Button>
      </form>
    </SettingsCard>
  );
}
