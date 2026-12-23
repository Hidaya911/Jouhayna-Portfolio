import { FaqBud } from "@/components/icons/leaves";
import { Container } from "@/components/ui/Container";
import { FAQS } from "@/lib/data/site";
import { SectionHeading } from "./SectionHeading";

export function Faq() {
  return (
    <section id="faq" className="bg-paper">
      <Container className="flex flex-wrap gap-x-[72px] gap-y-7 pt-[92px] pb-[100px]">
        <SectionHeading className="flex-[1_1_280px]">أسئلة قبل الحجز</SectionHeading>

        <div className="flex-[2.2_1_440px]">
          {FAQS.map((faq) => (
            /* Sharing a name makes the browser keep one answer open at a time. */
            <details key={faq.question} name="faq" className="group border-b-[1.5px] border-line">
              <summary className="flex min-h-[84px] cursor-pointer items-center gap-4 text-[clamp(26px,2.2vw,30px)] leading-[1.3] font-semibold">
                <FaqBud />
                <span>{faq.question}</span>
              </summary>
              <p className="max-w-[58ch] pe-0 ps-[52px] pb-7 text-[24px] leading-[1.6] group-open:animate-reveal">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
