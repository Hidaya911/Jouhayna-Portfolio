import Image from "next/image";
import { SproutBullet } from "@/components/icons/leaves";
import { ButtonLink } from "@/components/ui/Button";
import { IMAGES, QUALIFICATIONS } from "@/lib/data/site";

/* Stems draw bottom-up, so the last qualification starts first. */
const SPROUT_TIMING = [
  { stemDelay: 1.5, leafDelay: 1.9, short: true },
  { stemDelay: 1.1, leafDelay: 1.65 },
  { stemDelay: 0.7, leafDelay: 1.4 },
];

export function Hero() {
  return (
    <section className="overflow-hidden">
      <div className="flex flex-wrap items-stretch">
        <div className="box-border flex flex-[1_1_380px] flex-col justify-center px-5 pt-9 pb-[60px] tablet:pt-10 tablet:pr-[max(48px,calc((100vw-1144px)/2))] tablet:pb-[70px] tablet:pl-[10%]">
          <h1 className="m-0 text-[clamp(52px,5.9vw,84px)] leading-[1.12] font-semibold text-balance">
            خطوة أولى في رحلة فهمك لنفسك
          </h1>
          <p className="mt-[22px] max-w-[30ch] text-[clamp(24px,1.9vw,27px)] leading-[1.55]">
            علاج نفسي آمن، إنساني، ومناسب لك، مع احترام كامل لخصوصيتك وحدودك.
          </p>
          <ButtonLink href="/booking" className="mt-[30px] min-h-[60px] self-start px-10 text-[27px]">
            احجز جلستك
          </ButtonLink>

          <div className="mt-11">
            <p className="text-[34px] leading-[1.2] font-semibold">جهينة مسلم</p>
            <ul className="mt-1.5">
              {QUALIFICATIONS.map((item, i) => (
                <li key={item} className="flex items-center gap-3.5">
                  <SproutBullet {...SPROUT_TIMING[i]} />
                  <span className="text-[clamp(25px,2.1vw,29px)] leading-[1.3] font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative order-first ms-[8%] min-h-[clamp(430px,78vw,660px)] basis-full tablet:order-none tablet:ms-0 tablet:min-h-[780px] tablet:shrink tablet:grow-0 tablet:basis-[44%]">
          <div className="absolute inset-0 animate-unveil overflow-hidden rounded-tr-[clamp(180px,22vw,320px)]">
            <Image
              src={IMAGES.portrait}
              alt="جهينة مسلم، أخصائية نفسية عيادية"
              fill
              preload
              sizes="(max-width: 896px) 92vw, 44vw"
              className="animate-settle object-cover object-[50%_12%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
