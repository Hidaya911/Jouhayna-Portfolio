export const IMAGES = {
  portrait: "/images/1000676783.jpg",
  monogram: "/images/logo-monogram.png",
  logoWhite: "/images/logo-full-white.png",
} as const;

export const NAV_LINKS = [
  { href: "#topics", label: "بماذا أساعدك" },
  { href: "#prices", label: "الأسعار" },
  { href: "#faq", label: "أسئلة شائعة" },
  { href: "#contact", label: "تواصل معي" },
] as const;

export const QUALIFICATIONS = [
  "بكالوريوس علم نفس عيادي",
  "دبلوم علم نفس مهني",
  "ماستر علم نفس عيادي",
] as const;

export const TOPICS = [
  "الاكتئاب",
  "الصدمات",
  "الحزن المستمر",
  "اضطرابات القلق",
  "نوبات الهلع",
  "آلام جسدية ليس لها سبب طبي",
] as const;

export const FAQS = [
  {
    question: "كيف أحجز جلسة؟",
    answer:
      "املأ استمارة الاستشارة واختر الباقة والوقت الذي تفضله، ثم سيتم التواصل معك عبر الواتساب لتأكيد الموعد.",
  },
  {
    question: "لماذا تسأل الاستمارة عن صحتي؟",
    answer:
      "تساعدني إجاباتك على تكوين فهم أولي لحالتك، وتقديم استشارة تتناسب مع احتياجاتك، مع احترام كامل لخصوصيتك وحدودك.",
  },
  {
    question: "هل أحتاج إلى تشخيص سابق؟",
    answer:
      "لا. إن كان لديك تشخيص سابق أو أدوية تتناولها حاليًا، يمكنك ذكرها في الاستمارة.",
  },
  {
    question: "هل يمكنني البدء بجلسة واحدة؟",
    answer:
      "نعم، الجلسة الفردية بسعر 250 درهمًا ($68). وفي باقتي 3 و6 جلسات يكون سعر الجلسة الواحدة أقل.",
  },
] as const;

export const CONTACTS = [
  {
    kind: "whatsapp",
    label: "واتساب",
    value: "",
    href: "https://wa.me/96181220497",
  },
  {
    kind: "instagram",
    label: "إنستغرام",
    value: "",
    href: "https://www.instagram.com/jouhayna.psy?bqrl=eXN1Y2gxZ2dhZ2Jr",
  },
  {
    kind: "facebook",
    label: "فيسبوك",
    value: "",
    href: "https://www.facebook.com/share/1D2TiKs8sQ/",
  },
] as const;

export type ContactKind = (typeof CONTACTS)[number]["kind"];
