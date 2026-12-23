import { TopicLeaf } from "@/components/icons/leaves";
import { Container } from "@/components/ui/Container";
import { TOPICS } from "@/lib/data/site";
import { SectionHeading } from "./SectionHeading";

export function Topics() {
  return (
    <section id="topics" className="bg-paper">
      <Container className="flex flex-wrap gap-x-[72px] gap-y-9 pt-[92px] pb-24">
        <div className="flex-[1_1_300px]">
          <SectionHeading>بماذا يمكنني مساعدتك؟</SectionHeading>
          <p className="mt-4 max-w-[30ch] text-[25px] leading-[1.55]">
            قد يكون ما تمر به واحدًا من هذه، أو أكثر من واحد معًا، أو شيئًا آخر تكتبه لي في الاستمارة.
          </p>
        </div>

        <ul className="grid flex-[2_1_440px] grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-x-12">
          {TOPICS.map((topic, i) => (
            <li key={topic} className="group flex min-h-[92px] items-center gap-3.5 border-b-[1.5px] border-line">
              <TopicLeaf index={i} />
              <span className="text-[clamp(28px,2.4vw,33px)] leading-[1.25] font-semibold">{topic}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
