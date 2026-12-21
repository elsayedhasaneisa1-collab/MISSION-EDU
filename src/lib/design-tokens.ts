/**
 * مرآة JS للـ Design Tokens الموجودة في globals.css.
 * بتُستخدم في قسم «الهوية البصرية» (Preview) وأي مكوّن محتاج قيمة اللون حرفياً.
 * نسب التباين محسوبة فعلياً (WCAG 2.1) ومش مفترضة.
 */

export type ColorToken = {
  name: string;
  ar: string;
  hex: string;
  varName: string;
  role: string;
  onColor: string;
  contrast: string;
};

export const colorTokens: ColorToken[] = [
  {
    name: "Cream",
    ar: "كريمي",
    hex: "#FAF6EE",
    varName: "--color-cream",
    role: "الخلفية الأساسية (60%)",
    onColor: "#110E1F",
    contrast: "Ink على Cream · 17.7:1 (AAA)",
  },
  {
    name: "Butter",
    ar: "زبدة",
    hex: "#F2E9D8",
    varName: "--color-butter",
    role: "الخلفيات الثانوية والأقسام",
    onColor: "#110E1F",
    contrast: "Ink على Butter · 15.8:1 (AAA)",
  },
  {
    name: "Paper",
    ar: "أبيض البطاقات",
    hex: "#FFFFFF",
    varName: "--color-paper",
    role: "بطاقات المحتوى",
    onColor: "#110E1F",
    contrast: "Ink على Paper · 19.0:1 (AAA)",
  },
  {
    name: "Midnight Ink",
    ar: "حبر منتصف الليل",
    hex: "#110E1F",
    varName: "--color-ink",
    role: "النصوص والحدود والظلال والفوتر (25%)",
    onColor: "#FAF6EE",
    contrast: "Cream على Ink · 17.7:1 (AAA)",
  },
  {
    name: "Electric Cobalt",
    ar: "كوبالت كهربائي",
    hex: "#2447FF",
    varName: "--color-cobalt",
    role: "اللون الأساسي والأزرار والهيرو (10%)",
    onColor: "#FAF6EE",
    contrast: "Cream على Cobalt · 5.7:1 (AA) · Lime 5.2:1",
  },
  {
    name: "Cobalt Dark",
    ar: "كوبالت غامق",
    hex: "#1834D6",
    varName: "--color-cobalt-dark",
    role: "حالة hover والتدرجات",
    onColor: "#FAF6EE",
    contrast: "Cream على Cobalt Dark · 7.8:1 (AAA)",
  },
  {
    name: "Vermilion",
    ar: "فيرمليون",
    hex: "#FF4D2D",
    varName: "--color-vermilion",
    role: "العروض والتنبيهات والأزرار الثانوية",
    onColor: "#110E1F",
    contrast: "Ink على Vermilion · 5.8:1 (AA) — ممنوع Cream عليها",
  },
  {
    name: "Vermilion Dark",
    ar: "فيرمليون غامق",
    hex: "#DC3819",
    varName: "--color-vermilion-dark",
    role: "حدود ولمسات (مش خلفية لنص صغير)",
    onColor: "#110E1F",
    contrast: "Ink · 4.2:1 وCream · 4.2:1 — AA للنص الكبير فقط",
  },
  {
    name: "Acid Lime",
    ar: "لايم",
    hex: "#C9FF3B",
    varName: "--color-lime",
    role: "التمييز والحالة النشطة والشارات (5%)",
    onColor: "#110E1F",
    contrast: "Ink على Lime · 16.2:1 (AAA)",
  },
  {
    name: "Tangerine",
    ar: "يوسفي",
    hex: "#FF9F1C",
    varName: "--color-tangerine",
    role: "لون مساعد للملصقات والشارات",
    onColor: "#110E1F",
    contrast: "Ink على Tangerine · 9.3:1 (AAA)",
  },
];

export const shadowTokens = [
  { name: "shadow-pop-sm", value: "3px 3px 0 #110E1F", use: "الأزرار الصغيرة والملصقات" },
  { name: "shadow-pop", value: "6px 6px 0 #110E1F", use: "البطاقات والأزرار الرئيسية" },
  { name: "shadow-pop-lg", value: "10px 10px 0 #110E1F", use: "الهيرو والبانات الكبيرة" },
  { name: "shadow-pop-lime", value: "6px 6px 0 #C9FF3B", use: "العناصر على خلفية Ink" },
  { name: "shadow-pop-vermilion", value: "6px 6px 0 #FF4D2D", use: "العروض والتنبيهات" },
];

export const radiusTokens = [
  { name: "rounded-btn", value: "16px", use: "الأزرار الصغيرة والحقول" },
  { name: "rounded-card", value: "24px", use: "البطاقات والأقسام" },
  { name: "rounded-hero", value: "32px", use: "الهيرو والبانات الكبيرة" },
];

export const typeTokens = [
  {
    name: "Lalezar",
    use: "العناوين الكبيرة، اسم البراند، الأرقام، وعناوين SVG",
    className: "font-lalezar",
    sample: "مِشِن إيدو — نتعلّم مع بعض",
  },
  {
    name: "Alexandria",
    use: "النصوص والأزرار والنماذج والجداول وواجهة النظام (300→900)",
    className: "font-alexandria",
    sample: "كل طالب ليه حساب: ينشر شرح، يطلب مساعدة، ويتفاعل مع زمايله.",
  },
  {
    name: "Aref Ruqaa",
    use: "جملة زخرفية قصيرة فقط (مش للفقرات)",
    className: "font-aref",
    sample: "العلم نور.. والزمايل سند",
  },
];

export const motionTokens = [
  { name: "الختم (StickerBadge)", value: "18s linear infinite", note: "دوران 360°" },
  { name: "Marquee", value: "34s / 48s linear", note: "pauseOnHover" },
  { name: "Orbiting Circles", value: "22s / 30s", note: "اتجاهين مختلفين" },
  { name: "الحلقات الزخرفية", value: "2.4s – 6s", note: "sparkle / swing / float" },
  { name: "المدخلات (BlurFade)", value: "0.5s – 0.9s", note: "whileInView + once" },
];
