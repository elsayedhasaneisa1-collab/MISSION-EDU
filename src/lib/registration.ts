/**
 * قوائم المحافظات والنوع والصف الدراسي محفوظة في الكود (مش في الداتابيز)
 * لتقليل استهلاك قاعدة البيانات وتسريع الواجهة.
 */

export const GOVERNORATE_ITEMS = [
  { name: "القاهرة", region: "القاهرة الكبرى" },
  { name: "الجيزة", region: "القاهرة الكبرى" },
  { name: "القليوبية", region: "القاهرة الكبرى" },
  { name: "الإسكندرية", region: "الساحل ومطروح" },
  { name: "مطروح", region: "الساحل ومطروح" },
  { name: "البحيرة", region: "الدلتا" },
  { name: "الدقهلية", region: "الدلتا" },
  { name: "الشرقية", region: "الدلتا" },
  { name: "المنوفية", region: "الدلتا" },
  { name: "الغربية", region: "الدلتا" },
  { name: "كفر الشيخ", region: "الدلتا" },
  { name: "دمياط", region: "الدلتا" },
  { name: "الإسماعيلية", region: "القناة وسيناء" },
  { name: "بورسعيد", region: "القناة وسيناء" },
  { name: "السويس", region: "القناة وسيناء" },
  { name: "شمال سيناء", region: "القناة وسيناء" },
  { name: "جنوب سيناء", region: "القناة وسيناء" },
  { name: "الفيوم", region: "الصعيد" },
  { name: "بني سويف", region: "الصعيد" },
  { name: "المنيا", region: "الصعيد" },
  { name: "أسيوط", region: "الصعيد" },
  { name: "سوهاج", region: "الصعيد" },
  { name: "قنا", region: "الصعيد" },
  { name: "الأقصر", region: "الصعيد" },
  { name: "أسوان", region: "الصعيد" },
  { name: "البحر الأحمر", region: "الحدود والبحر الأحمر" },
  { name: "الوادي الجديد", region: "الحدود والبحر الأحمر" },
] as const;

export const GOVERNORATES: readonly string[] = GOVERNORATE_ITEMS.map((item) => item.name);

export const GENDERS = [
  { value: "male", label: "ذكر", hint: "أفاتارات شبابية", avatar: "/avatars/boy-01.png" },
  { value: "female", label: "أنثى", hint: "أفاتارات بناتية", avatar: "/avatars/girl-01.png" },
] as const;

export const REGISTRATION_GRADES = ["أولى ثانوي", "تانية ثانوي", "تالتة ثانوي"] as const;

export const GRADE_ITEMS = [
  { value: "أولى ثانوي", label: "أولى ثانوي", badge: "١ث", hint: "تأسيس وبداية" },
  { value: "تانية ثانوي", label: "تانية ثانوي", badge: "٢ث", hint: "علمي / أدبي" },
  { value: "تالتة ثانوي", label: "تالتة ثانوي", badge: "٣ث", hint: "سنة الهدف" },
] as const;

/** توحيد الحروف العربية في البحث (أ/إ/آ -> ا، ة -> ه، ى -> ي) لسهولة البحث عن المحافظات والمواد */
export function normalizeArabicSearch(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F]/g, "");
}

export function normalizePhone(value: string): string {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const normalized = value
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[\s\-()]/g, "")
    .replace(/^\+20/, "0");
  return normalized;
}

export function isValidEgyptianPhone(value: string): boolean {
  return /^01[0125][0-9]{8}$/.test(normalizePhone(value));
}

export function normalizeUsername(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}
