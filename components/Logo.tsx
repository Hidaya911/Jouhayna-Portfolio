import Image from "next/image";
import Link from "next/link";
import { IMAGES } from "@/lib/data/site";
import { cn } from "@/lib/cn";

/** Green monogram, links home. */
export function MonogramLink({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} aria-label="جهينة مسلم، الصفحة الرئيسية" className="block">
      <Image src={IMAGES.monogram} alt="شعار جهينة مسلم" width={146} height={77} preload className="block h-auto w-[146px]" />
    </Link>
  );
}

/** Full white logo, for dark green backgrounds. */
export function WhiteLogo({ className, width = 230 }: { className?: string; width?: number }) {
  return (
    <Image
      src={IMAGES.logoWhite}
      alt="Juhayna Muslim"
      width={width}
      height={Math.round((width * 810) / 1780)}
      className={cn("block h-auto", className)}
    />
  );
}
