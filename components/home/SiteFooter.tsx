import { SocialIcon } from "@/components/icons/social";
import { WhiteLogo } from "@/components/Logo";
import { Container } from "@/components/ui/Container";
import { CONTACTS } from "@/lib/data/site";
import { SectionHeading } from "./SectionHeading";

export function SiteFooter() {
  return (
    <footer id="contact" className="bg-brand-dark text-white">
      <Container className="pt-20 pb-12">
        <SectionHeading className="text-center md:text-start">تواصل معي</SectionHeading>

        {/* On mobile the list is centered as one block, so the icons stay in a column. */}
        <ul className="mx-auto mt-[34px] flex w-fit flex-col gap-y-[26px] md:w-auto md:flex-row md:flex-wrap md:gap-x-10">
          {CONTACTS.map((contact) => (
            <li key={contact.kind} className="md:flex-[1_1_250px]">
              <a
                href={contact.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-16 items-center gap-[18px] text-white"
              >
                <SocialIcon kind={contact.kind} color="#efc3a6" className="size-[38px] flex-none" />
                <span className="flex flex-col">
                  <span className="text-[28px] leading-[1.25] font-semibold underline-offset-[6px] group-hover:underline">
                    {contact.label}
                  </span>
                  {contact.value && (
                    <span dir="auto" className="text-[21px] leading-[1.4]">
                      {contact.value}
                    </span>
                  )}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <WhiteLogo className="mx-auto mt-[72px] w-[230px]" />
      </Container>
    </footer>
  );
}
