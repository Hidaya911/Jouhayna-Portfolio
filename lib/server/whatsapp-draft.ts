/**
 * WhatsApp welcome message for the admin.
 *
 * When the admin presses "تواصل عبر واتساب" on a request, this file prepares
 * the message that appears already typed in WhatsApp. It welcomes the client
 * and asks them to choose a payment method to confirm the session.
 *
 * Arabic addresses a woman and a man differently (بكِ / بكَ، اختاري / اخترْ),
 * so there is one version for each, chosen from the gender the client gave in
 * the booking form. The client's name is the only other thing filled in.
 *
 * Steps:
 *   1. `MESSAGES`       the two versions of the message, with full vowel marks.
 *   2. `writeMessage`   picks the version for the client and puts the name in.
 *   3. `whatsappLink`   builds the wa.me link that opens the chat with the text typed in.
 */
import "server-only";
import type { BookingRequest } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* 1. The message, in a version for each gender                        */
/* ------------------------------------------------------------------ */

type Gender = "female" | "male";

/** Each version is a list of lines; {name} is replaced with the client's name. */
const MESSAGES: Record<Gender, string[]> = {
  // Addressing a woman: كسرة (ـِ) on the "you" endings, and the feminine "اختاري".
  female: [
    "مرحبًا {name}",
    "أهلًا وسهلًا بكِ، أنا سعيدة لأنكِ اخترتِني لمرافقتكِ في هذه الرحلة!",
    "لتثبيت الجلسة اختاري طريقة الدفع التي تناسبكِ:",
    "- تحويل بنكي",
    "- ويسترن يونيون",
    "- ويش",
    "- طريقة أخرى",
    "الأخصائية النفسية جهينة.",
  ],
  // Addressing a man: فتحة (ـَ) on the "you" endings, and the masculine "اخترْ".
  male: [
    "مرحبًا {name}",
    "أهلًا وسهلًا بكَ، أنا سعيدة لأنكَ اخترتَني لمرافقتكَ في هذه الرحلة!",
    "لتثبيت الجلسة اخترْ طريقة الدفع التي تناسبكَ:",
    "- تحويل بنكي",
    "- ويسترن يونيون",
    "- ويش",
    "- طريقة أخرى",
    "الأخصائية النفسية جهينة.",
  ],
};

/* ------------------------------------------------------------------ */
/* 2. The message for one client                                       */
/* ------------------------------------------------------------------ */

export function writeMessage(request: BookingRequest): string {
  // The admin view holds the gender as its Arabic label ("أنثى" / "ذكر").
  const gender: Gender = request.gender === "ذكر" ? "male" : "female";
  return MESSAGES[gender].join("\n").replace("{name}", request.name);
}

/* ------------------------------------------------------------------ */
/* 3. The WhatsApp link                                                */
/* ------------------------------------------------------------------ */

/** Opens a chat with the number (digits only, country code first) with `text` typed in. */
export function whatsappLink(phone: string, text?: string): string {
  const number = phone.replace(/\D/g, "");
  return text ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : `https://wa.me/${number}`;
}
