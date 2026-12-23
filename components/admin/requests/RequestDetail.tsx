import { SocialIcon } from "@/components/icons/social";
import { StatusLeaf } from "@/components/icons/leaves";
import { Button, buttonClass } from "@/components/ui/Button";
import { describeStatus } from "@/lib/requests";
import type { BookingRequest } from "@/lib/types";
import { AcceptPanel, DeletePanel } from "./panels";
import type { Panel } from "./useRequests";

type RequestDetailProps = {
  request: BookingRequest;
  panel: Panel;
  onTogglePanel: (panel: Panel) => void;
  onClosePanel: () => void;
  onContact: () => void;
  onAccept: (slot: { date: string; time: string }) => void;
  onReject: () => void;
  onDelete: () => void;
  busy: boolean;
  error: string | null;
};

const aed = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });

export function RequestDetail({
  request,
  panel,
  onTogglePanel,
  onClosePanel,
  onContact,
  onAccept,
  onReject,
  onDelete,
  busy,
  error,
}: RequestDetailProps) {
  const whatsapp = `https://wa.me/${request.phone.replace(/\D/g, "")}`;

  const facts = [
    { label: "الباقة", value: request.packageTitle },
    { label: "السعر", value: `${aed.format(request.priceAed)} درهم\n${usd.format(request.priceUsd)}` },
    { label: "الوقت المفضل", value: request.preferredTime },
    { label: "رقم الهاتف", value: <span dir="ltr">{request.phone}</span> },
    { label: "العمر", value: request.age },
    { label: "الجنس", value: request.gender },
    { label: "الحالة الاجتماعية", value: request.maritalStatus },
    { label: "المهنة / الدراسة", value: request.occupation },
  ];

  const history = [
    { label: "استشارات نفسية سابقة", value: request.previousCounseling },
    { label: "اضطرابات مشخّصة سابقًا", value: request.diagnosis },
    { label: "أدوية نفسية حالية", value: request.medication },
    { label: "حالات مزمنة أو أمراض أخرى", value: request.chronicCondition },
  ];

  return (
    <div className="animate-reveal">
      <div className="flex items-center gap-[18px]">
        <StatusLeaf status={request.status} className="size-[66px]" />
        <div className="flex-1">
          <h2 className="text-[clamp(36px,3.4vw,46px)] leading-[1.2] font-semibold">{request.name}</h2>
          <p role="status" className="text-[23px] leading-[1.4]">
            {describeStatus(request)}
          </p>
        </div>
      </div>

      <div className="mt-[26px] flex flex-wrap items-center gap-3 border-b-[1.5px] border-line pb-7">
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => !request.contacted && onContact()}
          className={buttonClass("primary", "min-h-[54px] px-[22px] text-[23px]")}
        >
          <SocialIcon kind="whatsapp" color="#ffffff" className="size-6 flex-none" />
          {request.contacted ? "مراسلة مجددًا" : "تواصل عبر واتساب"}
        </a>
        <Button
          variant="outline"
          aria-expanded={panel === "accept"}
          onClick={() => onTogglePanel("accept")}
          className="min-h-[54px] px-6 text-[23px]"
        >
          {request.status === "accepted" ? "تغيير الموعد" : "قبول"}
        </Button>
        {request.status !== "rejected" && (
          <Button variant="outline" onClick={onReject} disabled={busy} className="min-h-[54px] px-6 text-[23px] disabled:opacity-60">
            رفض
          </Button>
        )}
        <button
          type="button"
          onClick={() => onTogglePanel("delete")}
          className="ms-auto min-h-[54px] cursor-pointer px-2.5 text-[23px] font-semibold text-danger underline-offset-[6px] hover:underline"
        >
          حذف
        </button>
      </div>

      {panel === "accept" && (
        <AcceptPanel
          preferredTime={request.preferredTime}
          initial={request.slotInputs}
          busy={busy}
          onConfirm={onAccept}
          onCancel={onClosePanel}
        />
      )}
      {panel === "delete" && (
        <DeletePanel name={request.name} busy={busy} onConfirm={onDelete} onCancel={onClosePanel} />
      )}

      {error && (
        <p role="alert" className="mt-5 animate-reveal text-[23px] font-semibold text-danger">
          {error}
        </p>
      )}

      <dl className="mt-[30px] grid grid-cols-[repeat(auto-fit,minmax(min(125px,100%),1fr))] gap-x-6 gap-y-[22px]">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-[20px] leading-[1.3]">{fact.label}</dt>
            <dd className="mt-0.5 text-[24px] leading-[1.35] font-semibold whitespace-pre-line">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-[38px] flex flex-col gap-[26px]">
        <TextBlock title="سبب طلب الاستشارة" body={request.reason} />
        <TextBlock title="الأعراض الحالية" body={request.symptoms} />
        <div>
          <h3 className="mb-1 text-[24px] font-semibold">التاريخ الصحي والنفسي</h3>
          <ul className="text-[23px] leading-normal">
            {history.map((item) => (
              <li
                key={item.label}
                className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 border-b-[1.5px] border-line py-[13px]"
              >
                <span>{item.label}</span>
                <span className="font-semibold">{item.value}</span>
              </li>
            ))}
          </ul>
        </div>
        <TextBlock title="سؤال أو ملاحظة" body={request.note} />
      </div>
    </div>
  );
}

function TextBlock({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="text-[24px] leading-[1.35] font-semibold">{title}</h3>
      <p className="mt-1 max-w-[62ch] text-[24px] leading-[1.6] wrap-anywhere">{body}</p>
    </div>
  );
}
