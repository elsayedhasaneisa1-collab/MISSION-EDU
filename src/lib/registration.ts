export const GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "الدقهلية",
  "الشرقية",
  "القليوبية",
  "المنوفية",
  "الغربية",
  "كفر الشيخ",
  "دمياط",
  "البحيرة",
  "الإسماعيلية",
  "بورسعيد",
  "السويس",
  "شمال سيناء",
  "جنوب سيناء",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "الوادي الجديد",
  "مطروح",
] as const;

export const GENDERS = [
  { value: "male", label: "ذكر" },
  { value: "female", label: "أنثى" },
] as const;

export const REGISTRATION_GRADES = ["أولى ثانوي", "تانية ثانوي", "تالتة ثانوي"] as const;

export function normalizePhone(value: unknown): string {
  if (typeof value !== "string") return "";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const normalized = value
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[\s\-()]/g, "")
    .replace(/^\+20/, "0");
  return normalized;
}

export function isValidEgyptianPhone(value: unknown): boolean {
  return /^01[0125][0-9]{8}$/.test(normalizePhone(value));
}

export function normalizeUsername(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}
