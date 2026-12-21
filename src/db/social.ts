import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { socialLinks } from "@/db/schema";
import { newId } from "@/lib/utils";
import type { PublicSocialLink } from "@/lib/board-types";

export const SOCIAL_PLATFORMS = [
  { value: "whatsapp", label: "واتساب", placeholder: "https://wa.me/2010..." },
  { value: "facebook", label: "فيسبوك", placeholder: "https://facebook.com/..." },
  { value: "instagram", label: "إنستجرام", placeholder: "https://instagram.com/..." },
  { value: "tiktok", label: "تيك توك", placeholder: "https://tiktok.com/@..." },
  { value: "youtube", label: "يوتيوب", placeholder: "https://youtube.com/@..." },
  { value: "googlemaps", label: "خرائط جوجل", placeholder: "https://maps.google.com/?q=..." },
  { value: "phone", label: "هاتف", placeholder: "tel:+201..." },
  { value: "email", label: "بريد إلكتروني", placeholder: "mailto:name@example.com" },
] as const;

const SOCIAL_TTL_MS = 60_000;
let activeSocialCache: { at: number; value: PublicSocialLink[] } | null = null;

export function invalidateSocialCache(): void {
  activeSocialCache = null;
}

function normalizeUrl(platform: string, value: string): string {
  const trimmed = value.trim().slice(0, 300);
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return "";
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return "";

  if (platform === "phone") {
    const cleaned = trimmed.replace(/^tel:/i, "").replace(/[\s\-()]/g, "");
    if (!/^\+?[0-9]{7,15}$/.test(cleaned)) return "";
    return cleaned.startsWith("+") ? `tel:${cleaned}` : `tel:+20${cleaned.replace(/^0/, "")}`;
  }
  if (platform === "email") {
    const cleaned = trimmed.replace(/^mailto:/i, "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) return "";
    return `mailto:${cleaned}`;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    if (!parsed.hostname || !parsed.hostname.includes(".")) return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

async function getActiveSocialLinksRaw(): Promise<PublicSocialLink[]> {
  const rows = await db
    .select({
      id: socialLinks.id,
      platform: socialLinks.platform,
      label: socialLinks.label,
      url: socialLinks.url,
      sortOrder: socialLinks.sortOrder,
      isActive: socialLinks.isActive,
    })
    .from(socialLinks)
    .where(eq(socialLinks.isActive, true))
    .orderBy(asc(socialLinks.sortOrder), asc(socialLinks.createdAt));
  return rows;
}

export async function getAllSocialLinks(): Promise<PublicSocialLink[]> {
  const rows = await db
    .select({
      id: socialLinks.id,
      platform: socialLinks.platform,
      label: socialLinks.label,
      url: socialLinks.url,
      sortOrder: socialLinks.sortOrder,
      isActive: socialLinks.isActive,
    })
    .from(socialLinks)
    .orderBy(asc(socialLinks.sortOrder), asc(socialLinks.createdAt));
  return rows;
}

export async function upsertSocialLink(input: {
  id?: string;
  platform: string;
  label?: string;
  url: string;
  isActive?: boolean;
}) {
  const platform = SOCIAL_PLATFORMS.some((item) => item.value === input.platform)
    ? input.platform
    : "globe";
  const url = normalizeUrl(platform, input.url);
  if (!url) throw new Error("رابط غير صحيح أو بروتوكول غير مسموح به");
  const label = (input.label?.trim() || SOCIAL_PLATFORMS.find((item) => item.value === platform)?.label || "رابط").slice(0, 60);

  const existing = input.id
    ? await db.select().from(socialLinks).where(eq(socialLinks.id, input.id)).limit(1)
    : await db.select().from(socialLinks).where(eq(socialLinks.platform, platform)).limit(1);

  if (existing[0]) {
    const [updated] = await db
      .update(socialLinks)
      .set({ platform, label, url, isActive: input.isActive ?? existing[0].isActive })
      .where(eq(socialLinks.id, existing[0].id))
      .returning();
    invalidateSocialCache();
    return updated;
  }

  const [created] = await db
    .insert(socialLinks)
    .values({
      id: newId("soc"),
      platform,
      label,
      url,
      sortOrder: 0,
      isActive: input.isActive ?? true,
    })
    .returning();
  invalidateSocialCache();
  return created;
}

export async function toggleSocialLink(id: string, isActive: boolean) {
  const rows = await db.update(socialLinks).set({ isActive }).where(eq(socialLinks.id, id)).returning({ id: socialLinks.id });
  invalidateSocialCache();
  return rows.length > 0;
}

export async function deleteSocialLink(id: string) {
  const rows = await db.delete(socialLinks).where(eq(socialLinks.id, id)).returning({ id: socialLinks.id });
  invalidateSocialCache();
  return rows.length > 0;
}

/** روابط السوشيال للعرض العام (مع كاش 60 ثانية لتوفير موارد الداتابيز). */
export async function getActiveSocialLinks(): Promise<PublicSocialLink[]> {
  if (activeSocialCache && Date.now() - activeSocialCache.at < SOCIAL_TTL_MS) {
    return activeSocialCache.value;
  }
  try {
    const value = await getActiveSocialLinksRaw();
    activeSocialCache = { at: Date.now(), value };
    return value;
  } catch (error) {
    console.error("[social] failed to load links:", error instanceof Error ? error.message : error);
    return activeSocialCache?.value ?? [];
  }
}
