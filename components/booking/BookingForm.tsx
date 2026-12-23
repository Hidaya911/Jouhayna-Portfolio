"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { submitBooking, type BookingError } from "@/lib/actions/booking";
import { StepIndicator } from "./StepIndicator";
import { HealthStep, PersonalStep, ScheduleStep, type StepProps } from "./steps";
import { useBookingForm } from "./useBookingForm";

const STEPS = [PersonalStep, HealthStep, ScheduleStep];
const DONE = STEPS.length + 1;

const ERRORS: Record<BookingError, string> = {
  invalid: "بعض الإجابات غير مكتملة أو غير صحيحة. راجع/ي الخطوات السابقة، خصوصًا رقم الهاتف مع مفتاح الدولة.",
  "too-many": "تم إرسال عدة طلبات من هذا الجهاز مؤخرًا. يرجى المحاولة بعد قليل أو التواصل عبر واتساب.",
  server: "تعذّر إرسال الطلب الآن. يرجى المحاولة مرة أخرى بعد قليل.",
};

/** `initialPackage` preselects the package chosen on the home page ("1", "2" or "3"). */
export function BookingForm({ initialPackage }: { initialPackage?: string }) {
  const { values, bind, onChange, reset } = useBookingForm(initialPackage);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const cardRef = useRef<HTMLDivElement>(null);
  const sent = useRef(false);

  // Next keeps this page mounted (hidden) after leaving it. Once a request was sent,
  // start over on the next visit instead of showing the thank-you message again.
  // Answers typed but not yet sent are kept.
  useLayoutEffect(() => {
    return () => {
      if (!sent.current) return;
      sent.current = false;
      reset();
      setStep(1);
      setError(undefined);
    };
  }, [reset]);

  const goTo = (next: number) => {
    setStep(next);
    cardRef.current?.scrollIntoView({ block: "start" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < STEPS.length) return goTo(step + 1);

    setBusy(true);
    setError(undefined);
    try {
      const result = await submitBooking(values);
      if (result.ok) {
        sent.current = true;
        goTo(DONE);
      }
      else setError(ERRORS[result.error]);
    } catch {
      setError(ERRORS.server);
    } finally {
      setBusy(false);
    }
  };

  const CurrentStep = STEPS[step - 1];
  const stepProps: StepProps = {
    values,
    bind,
    onRadio: onChange,
    onSubmit: handleSubmit,
    onBack: step > 1 ? () => goTo(step - 1) : undefined,
    busy,
    error,
  };

  return (
    <div
      ref={cardRef}
      className="box-border flex-[1.7_1_460px] scroll-mt-4 rounded-[28px] bg-paper p-[clamp(22px,3.6vw,48px)]"
    >
      <StepIndicator current={step} />
      {step === DONE ? <SuccessMessage /> : <CurrentStep key={step} {...stepProps} />}
    </div>
  );
}

function SuccessMessage() {
  return (
    <div role="status" className="animate-reveal">
      <h2 className="text-[40px] leading-[1.2] font-semibold">وصل طلبك</h2>
      <p className="mt-4 mb-3.5 text-[25px]">
        شكرًا لك على تخصيص الوقت لتعبئة هذه الاستمارة. المعلومات التي قدمتها هي لغرض التقييم المبدئي، وستساعدني في
        تقديم استشارة نفسية تتناسب مع احتياجاتك.
      </p>
      <p className="mb-7 text-[25px] font-semibold">سيتم التواصل معك عبر الواتساب لتأكيد الموعد.</p>
      <ButtonLink href="/" className="min-h-[58px] px-[34px] text-[25px]">
        العودة إلى الرئيسية
      </ButtonLink>
    </div>
  );
}
