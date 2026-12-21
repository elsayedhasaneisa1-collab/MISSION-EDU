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

function normalizeUrl(platform: string, value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (platform === "phone") {
    const digits = trimmed.replace(/[\s-]/g, "");
    return digits.startsWith("+") ? `tel:${digits}` : `tel:+20${digits.replace(/^0/, "")}`;
  }
  if (platform === "email") {
    return trimmed.startsWith("mailto:") ? trimmed : `mailto:${trimmed}`;
  }
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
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
  if (!url) throw new Error("رابط غير صحيح");
  const label = input.label?.trim() || SOCIAL_PLATFORMS.find((item) => item.value === platform)?.label || "رابط";

  const existing = input.id
    ? await db.select().from(socialLinks).where(eq(socialLinks.id, input.id)).limit(1)
    : await db.select().from(socialLinks).where(eq(socialLinks.platform, platform)).limit(1);

  if (existing[0]) {
    const [updated] = await db
      .update(socialLinks)
      .set({ platform, label, url, isActive: input.isActive ?? existing[0].isActive })
      .where(eq(socialLinks.id, existing[0].id))
      .returning();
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
  return created;
}

export async function toggleSocialLink(id: string, isActive: boolean) {
  const rows = await db.update(socialLinks).set({ isActive }).where(eq(socialLinks.id, id)).returning({ id: socialLinks.id });
  return rows.length > 0;
}

export async function deleteSocialLink(id: string) {
  const rows = await db.delete(socialLinks).where(eq(socialLinks.id, id)).returning({ id: socialLinks.id });
  return rows.length > 0;
}

/** روابط السوشيال للعرض العام: لو الداتابيز مش متاحة الصفحة تفضل شغالة بدون روابط. */
export async function getActiveSocialLinks(): Promise<PublicSocialLink[]> {
  try {
    return await getActiveSocialLinksRaw();
  } catch (error) {
    console.error("[social] failed to load links:", error instanceof Error ? error.message : error);
    return [];
  }
}
