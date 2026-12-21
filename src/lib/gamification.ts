/**
 * منطق اللعبة المشترك (server + client): المستويات، الأفاتارات، قيم النقاط، وتوقيت مصر.
 * ملف نقي بدون أي استدعاء لقاعدة البيانات.
 */

/* ---------------- المستويات ---------------- */

export const LEVEL_COUNT = 40;

export type Tier = {
  key: string;
  title: string;
  from: number;
  to: number;
  /** لون الإطار حسب الفئة (من ألوان الهوية فقط) */
  frame: string;
  /** لون الشارة */
  badge: string;
  /** لون النص داخل الشارة */
  text: string;
};

export const TIERS: readonly Tier[] = [
  { key: "bronze", title: "مبتدئ", from: 1, to: 6, frame: "border-tangerine", badge: "bg-tangerine", text: "text-ink" },
  { key: "silver", title: "متعلّم", from: 7, to: 12, frame: "border-ink", badge: "bg-butter", text: "text-ink" },
  { key: "gold", title: "متفوّق", from: 13, to: 18, frame: "border-lime", badge: "bg-lime", text: "text-ink" },
  { key: "platinum", title: "نجم", from: 19, to: 24, frame: "border-cobalt", badge: "bg-cobalt", text: "text-cream" },
  { key: "diamond", title: "أستاذ", from: 25, to: 32, frame: "border-vermilion", badge: "bg-vermilion", text: "text-ink" },
  { key: "legend", title: "أسطورة", from: 33, to: 40, frame: "border-ink", badge: "bg-ink", text: "text-lime" },
];

/** النقاط المطلوبة للوصول لمستوى معين. المستوى 1 = 0 نقطة، ثم بتزيد تدريجياً. */
export function thresholdFor(level: number): number {
  if (level <= 1) return 0;
  return 25 * (level - 1) * level;
}

export function levelFromPoints(points: number): number {
  const safe = Math.max(0, Math.floor(points));
  let level = 1;
  while (level < LEVEL_COUNT && safe >= thresholdFor(level + 1)) level += 1;
  return level;
}

export type LevelInfo = {
  level: number;
  tier: Tier;
  points: number;
  current: number;
  next: number | null;
  progress: number;
  toNext: number;
};

export function levelInfo(points: number): LevelInfo {
  const safe = Math.max(0, Math.floor(points));
  const level = levelFromPoints(safe);
  const tier = TIERS.find((t) => level >= t.from && level <= t.to) ?? TIERS[0];
  const current = thresholdFor(level);
  const next = level >= LEVEL_COUNT ? null : thresholdFor(level + 1);
  const progress = next === null ? 100 : Math.min(100, Math.round(((safe - current) / (next - current)) * 100));
  return { level, tier, points: safe, current, next, progress, toNext: next === null ? 0 : next - safe };
}

/* ---------------- الأفاتارات ---------------- */

export type Gender = "male" | "female" | "unspecified";

export type AvatarDef = {
  key: string;
  gender: "male" | "female";
  minLevel: number;
  src: string;
};

const UNLOCK_LEVELS = [1, 1, 2, 3, 5, 7, 9, 12, 15, 19, 24, 30] as const;

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** 12 أفاتار شبابي + 12 بناتي، كل واحد بيفتح عند مستوى معين */
export const AVATARS: readonly AvatarDef[] = [
  ...UNLOCK_LEVELS.map((minLevel, i) => ({
    key: `boy-${pad(i + 1)}`,
    gender: "male" as const,
    minLevel,
    src: `/avatars/boy-${pad(i + 1)}.png`,
  })),
  ...UNLOCK_LEVELS.map((minLevel, i) => ({
    key: `girl-${pad(i + 1)}`,
    gender: "female" as const,
    minLevel,
    src: `/avatars/girl-${pad(i + 1)}.png`,
  })),
];

export function avatarGender(gender: string | null | undefined): "male" | "female" {
  return gender === "female" ? "female" : "male";
}

export function defaultAvatarKey(gender: string | null | undefined): string {
  return avatarGender(gender) === "female" ? "girl-01" : "boy-01";
}

export function avatarByKey(key: string | null | undefined): AvatarDef | undefined {
  if (!key) return undefined;
  return AVATARS.find((a) => a.key === key);
}

export function avatarSrc(key: string | null | undefined, gender: string | null | undefined): string {
  return avatarByKey(key)?.src ?? avatarByKey(defaultAvatarKey(gender))?.src ?? "/avatars/boy-01.png";
}

export function unlockedAvatars(level: number, gender: string | null | undefined): AvatarDef[] {
  const g = avatarGender(gender);
  return AVATARS.filter((a) => a.gender === g && a.minLevel <= level);
}

export function isAvatarAllowed(key: string, gender: string | null | undefined, level: number): boolean {
  const avatar = avatarByKey(key);
  if (!avatar) return false;
  return avatar.gender === avatarGender(gender) && avatar.minLevel <= level;
}

/* ---------------- النقاط ---------------- */

export const DEFAULT_POINTS = {
  signup: 20,
  daily: 5,
  streakStep: 1,
  streakCap: 30,
  milestone7: 30,
  milestone30: 150,
  lesson: 25,
  request: 10,
  reply: 5,
  like: 2,
  accepted: 25,
} as const;

export type PointsConfig = Record<keyof typeof DEFAULT_POINTS, number>;

export const POINT_LABELS: Record<keyof PointsConfig, string> = {
  signup: "نقاط التسجيل",
  daily: "نقاط الدخول اليومي",
  streakStep: "زيادة لكل يوم في الاستريك",
  streakCap: "أقصى عدد أيام يتحسب في الاستريك",
  milestone7: "مكافأة 7 أيام متواصلة",
  milestone30: "مكافأة 30 يوم متواصل",
  lesson: "نشر شرح فيديو",
  request: "نشر طلب مساعدة",
  reply: "الرد على طلب",
  like: "إعجاب على منشورك",
  accepted: "ردك اتعلّم إجابة مفيدة",
};

export const REASON_LABELS: Record<string, string> = {
  signup: "تسجيل حساب",
  daily: "دخول يومي",
  lesson: "نشر شرح",
  request: "نشر طلب مساعدة",
  reply: "رد على طلب",
  like: "إعجاب على منشورك",
  like_removed: "إلغاء إعجاب",
  accepted: "إجابة مفيدة",
  admin: "تعديل من الإدارة",
};

/** يتأكد إن القيم أرقام صحيحة معقولة، ويملأ الناقص بالافتراضي. */
export function sanitizePointsConfig(input: unknown): PointsConfig {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: PointsConfig = { ...DEFAULT_POINTS };
  for (const key of Object.keys(DEFAULT_POINTS) as (keyof PointsConfig)[]) {
    const value = source[key];
    if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 10_000) {
      out[key] = value;
    }
  }
  return out;
}

/* ---------------- توقيت مصر (لاستريك اليوم) ---------------- */

const CAIRO_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Cairo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** يرجّع تاريخ اليوم بتوقيت القاهرة بصيغة YYYY-MM-DD */
export function cairoDay(date: Date = new Date()): string {
  return CAIRO_DAY.format(date);
}


/* ---------------- شارات الإنجاز ---------------- */

export type StudentStats = {
  lessons: number;
  requests: number;
  replies: number;
  accepted: number;
  likesReceived: number;
  saved: number;
};

export type BadgeDef = {
  key: string;
  label: string;
  description: string;
  earned: (stats: StudentStats, context: { points: number; streak: number; longestStreak: number }) => boolean;
};

export const BADGES: readonly BadgeDef[] = [
  { key: "first-step", label: "أول خطوة", description: "نشرت أول منشور على اللوحة", earned: (s) => s.lessons + s.requests >= 1 },
  { key: "explainer", label: "شارح", description: "نشرت 3 شروحات فيديو", earned: (s) => s.lessons >= 3 },
  { key: "helper", label: "منقذ", description: "ردّك اتعلّم كإجابة مفيدة", earned: (s) => s.accepted >= 1 },
  { key: "helper-plus", label: "منقذ محترف", description: "5 ردود مفيدة", earned: (s) => s.accepted >= 5 },
  { key: "consistent", label: "مثابر", description: "استريك 7 أيام", earned: (_s, c) => c.longestStreak >= 7 },
  { key: "consistent-plus", label: "ما بيوقفش", description: "استريك 30 يوم", earned: (_s, c) => c.longestStreak >= 30 },
  { key: "rising", label: "نجم صاعد", description: "وصلت للمستوى 5", earned: (_s, c) => levelFromPoints(c.points) >= 5 },
  { key: "star", label: "نجم المنصة", description: "وصلت للمستوى 10", earned: (_s, c) => levelFromPoints(c.points) >= 10 },
  { key: "popular", label: "محبوب", description: "10 إعجابات على منشوراتك", earned: (s) => s.likesReceived >= 10 },
  { key: "collector", label: "جامع الدروس", description: "حفظت 5 منشورات للمراجعة", earned: (s) => s.saved >= 5 },
];

export function earnedBadges(
  stats: StudentStats,
  context: { points: number; streak: number; longestStreak: number },
): BadgeDef[] {
  return BADGES.filter((badge) => badge.earned(stats, context));
}

/** مهام يومية بسيطة تتحقق من أحداث النقاط اليوم (بدون نقاط إضافية). */
export type DailyMission = {
  key: string;
  label: string;
  target: number;
  done: boolean;
  reward: number;
};

export function buildDailyMissions(today: { daily: boolean; lessons: number; requests: number; replies: number; accepted: number }): DailyMission[] {
  return [
    { key: "daily", label: "افتح المنصة النهاردة", target: 1, done: today.daily, reward: 0 },
    { key: "help", label: "ساعد زميل برد أو إجابة", target: 1, done: today.replies >= 1 || today.accepted >= 1, reward: 0 },
    { key: "share", label: "شارك شرح أو اطلب مساعدة", target: 1, done: today.lessons + today.requests >= 1, reward: 0 },
  ];
}
