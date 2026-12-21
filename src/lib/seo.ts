import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

export const OG_IMAGE = "/og-image.png";

/** بيانات SEO و Open Graph و Twitter لكل صفحة بشكل موحّد. */
export function pageMeta(title: string, description?: string): Metadata {
  const desc = description ?? siteConfig.brand.description;
  return {
    title,
    description: desc,
    openGraph: {
      title: `${title} | ${siteConfig.brand.name}`,
      description: desc,
      type: "website",
      locale: "ar_EG",
      siteName: siteConfig.brand.name,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: siteConfig.brand.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [OG_IMAGE],
    },
  };
}
