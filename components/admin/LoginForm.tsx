"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/fields";
import { PasswordField } from "@/components/ui/PasswordField";
import { signIn, type SignInError } from "@/lib/actions/auth";

const ERRORS: Record<SignInError | "server", string> = {
  invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "too-many": "محاولات كثيرة. يرجى الانتظار 15 دقيقة ثم المحاولة مجددًا.",
  server: "تعذّر تسجيل الدخول الآن. حاولي مرة أخرى بعد قليل.",
};

export function LoginForm() {
  const [error, setError] = useState<keyof typeof ERRORS | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError(null);
    try {
      const result = await signIn(data.get("email"), data.get("password"));
      if (result.ok) {
        // Clear the fields, then load the dashboard fully so it is built from fresh
        // server data and no page kept from before sign-in is reused.
        form.reset();
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is intended (see the Next.js "Preserving UI state" guide).
        window.location.href = "/admin/requests";
        return;
      }
      setError(result.error);
    } catch {
      setError("server");
    }
    setBusy(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <TextField
        id="admin-email"
        name="email"
        type="email"
        label="البريد الإلكتروني"
        dir="ltr"
        autoComplete="username"
        required
        className="text-left"
      />

      <PasswordField
        id="admin-password"
        name="password"
        label="كلمة المرور"
        autoComplete="current-password"
        required
      />

      {error && (
        <p role="alert" className="animate-reveal text-[22px] text-danger">
          {ERRORS[error]}
        </p>
      )}

      <Button type="submit" disabled={busy} className="mt-1.5 min-h-[58px] text-[25px] disabled:opacity-70">
        {busy ? "جارٍ الدخول…" : "تسجيل الدخول"}
      </Button>
    </form>
  );
}
