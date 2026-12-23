"use client";

import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { RadioGroup, TextAreaField, TextField, YES_NO_OPTIONS } from "@/components/ui/fields";
import { GENDER_OPTIONS, MARITAL_STATUS_OPTIONS } from "@/lib/data/intake";
import { PACKAGES } from "@/lib/data/packages";
import type { BookingFormValues } from "@/lib/types";
import { StepActions } from "./StepActions";
import type { BindField } from "./useBookingForm";

export type StepProps = {
  values: BookingFormValues;
  bind: BindField;
  onRadio: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack?: () => void;
  busy?: boolean;
  /** Shown above the submit button when sending failed. */
  error?: string;
};

function StepForm({ title, onSubmit, children }: { title: string; onSubmit: StepProps["onSubmit"]; children: ReactNode }) {
  return (
    <form onSubmit={onSubmit} className="flex animate-reveal flex-col gap-[30px]">
      <h2 className="text-[36px] leading-[1.2] font-semibold">{title}</h2>
      {children}
    </form>
  );
}

/** A yes/no question that reveals a follow-up field on "yes". */
function YesNoWithDetail({
  legend,
  name,
  value,
  onRadio,
  children,
}: {
  legend: string;
  name: keyof BookingFormValues;
  value: string;
  onRadio: StepProps["onRadio"];
  children: ReactNode;
}) {
  return (
    <div>
      <RadioGroup legend={legend} name={name} options={YES_NO_OPTIONS} value={value} onChange={onRadio} />
      {value === "yes" && <div className="mt-[18px] animate-reveal">{children}</div>}
    </div>
  );
}

const PACKAGE_OPTIONS = PACKAGES.map((p) => ({
  value: String(p.id),
  label: (
    <>
      <span className="font-semibold">{p.shortTitle}</span>
      <br />
      {p.priceAed} درهم
      <br />
      <span dir="ltr">{p.priceUsd}</span>
    </>
  ),
}));

export function PersonalStep({ values, bind, onRadio, onSubmit }: StepProps) {
  return (
    <StepForm title="معلوماتك" onSubmit={onSubmit}>
      <TextField label="الاسم" autoComplete="name" required {...bind("name")} />
      <RadioGroup legend="الجنس" name="gender" options={GENDER_OPTIONS} value={values.gender} onChange={onRadio} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-[26px]">
        <TextField
          label="العمر"
          inputMode="numeric"
          pattern="[0-9]{1,3}"
          title="العمر بالأرقام"
          required
          {...bind("age")}
        />
        <TextField label="المهنة / الدراسة" required {...bind("occupation")} />
      </div>
      <RadioGroup
        legend="الحالة الاجتماعية"
        name="maritalStatus"
        options={MARITAL_STATUS_OPTIONS}
        value={values.maritalStatus}
        onChange={onRadio}
        optionWidth="lg"
      />
      <TextField
        label="رقم الهاتف مع مفتاح الدولة"
        type="tel"
        dir="ltr"
        autoComplete="tel"
        placeholder="+971"
        pattern="\s*(\+|00)[1-9][0-9\s\-\(\)]{6,20}"
        title="الرقم مع مفتاح الدولة، مثل ‎+971 50 123 4567"
        required
        className="text-left"
        {...bind("phone")}
      />
      {/* Honeypot: hidden from people and screen readers; bots that fill it are ignored. */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...bind("website")} />
        </label>
      </div>
      <StepActions />
    </StepForm>
  );
}

export function HealthStep({ values, bind, onRadio, onSubmit, onBack }: StepProps) {
  return (
    <StepForm title="صحتك النفسية والجسدية" onSubmit={onSubmit}>
      <TextAreaField
        label="سبب طلب الاستشارة؟"
        hint="وصف مختصر للمشكلة أو السبب الذي دفعك لطلب الاستشارة"
        required
        {...bind("reason")}
      />
      <TextAreaField
        label="الأعراض الحالية"
        hint="يرجى وصف الأعراض النفسية الحالية التي تعاني منها، مثل: التوتر، الأرق، الحزن المستمر، اضطرابات بالنوم، نوبات هلع، آلام جسدية ليس لها سبب طبي"
        required
        {...bind("symptoms")}
      />
      <RadioGroup
        legend="هل سبق لك تلقي استشارات نفسية؟"
        name="previousCounseling"
        options={YES_NO_OPTIONS}
        value={values.previousCounseling}
        onChange={onRadio}
      />
      <YesNoWithDetail
        legend="هل تعاني من أي اضطرابات نفسية معروفة وشُخّصت سابقًا من طبيب نفسي؟"
        name="hasDiagnosis"
        value={values.hasDiagnosis}
        onRadio={onRadio}
      >
        <TextField label="يرجى ذكر التشخيص" optional {...bind("diagnosis")} />
      </YesNoWithDetail>
      <YesNoWithDetail
        legend="هل تتناول أي أدوية نفسية حاليًا؟"
        name="takesMedication"
        value={values.takesMedication}
        onRadio={onRadio}
      >
        <TextField label="اذكر أسماء الأدوية النفسية التي تستخدمها حاليًا" optional {...bind("medication")} />
      </YesNoWithDetail>
      <YesNoWithDetail
        legend="هل تعاني من أي حالات صحية مزمنة أو أمراض أخرى؟"
        name="hasChronicCondition"
        value={values.hasChronicCondition}
        onRadio={onRadio}
      >
        <TextField label="يرجى التوضيح" required {...bind("chronicCondition")} />
      </YesNoWithDetail>
      <StepActions onBack={onBack} />
    </StepForm>
  );
}

export function ScheduleStep({ values, bind, onRadio, onSubmit, onBack, busy, error }: StepProps) {
  return (
    <StepForm title="موعد الجلسة" onSubmit={onSubmit}>
      <TextAreaField label="الوقت المفضل لديك للاستشارة" hint="أيام أو أوقات محددة" rows={2} required {...bind("preferredTime")} />
      <RadioGroup
        legend="الباقة"
        name="packageId"
        options={PACKAGE_OPTIONS}
        value={values.packageId}
        onChange={onRadio}
        optionWidth="md"
      />
      <TextAreaField label="هل ترغب/ين بإضافة أي سؤال أو ملاحظة؟" optional {...bind("note")} />
      {error && (
        <p role="alert" className="animate-reveal text-[23px] font-semibold text-danger">
          {error}
        </p>
      )}
      <StepActions onBack={onBack} submitLabel={busy ? "جارٍ الإرسال…" : "أرسل طلب الحجز"} busy={busy} />
    </StepForm>
  );
}
