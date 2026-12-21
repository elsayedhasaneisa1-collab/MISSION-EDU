import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL || "https://mission-edu.example";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ["", "/learn", "/board", "/game", "/register", "/privacy", "/terms", "/rules"].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === "/board" ? "hourly" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
