import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`,
    template: `%s | ${siteConfig.brand.name}`,
  },
  description: siteConfig.brand.description,
  keywords: [
    "منصة تعليمية",
    "الثانوية العامة",
    "مصر",
    "شرح دروس",
    "طلاب بتساعد بعضها",
    "MISSION EDU",
  ],
  authors: [{ name: siteConfig.brand.owner }],
  openGraph: {
    title: `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`,
    description: siteConfig.brand.description,
    locale: "ar_EG",
    type: "website",
    siteName: siteConfig.brand.name,
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF6EE",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* الخطوط من Google Fonts بروابط مباشرة (Lalezar / Alexandria / Aref Ruqaa) */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700;800;900&family=Aref+Ruqaa:wght@700&family=Lalezar&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-cream font-alexandria text-ink antialiased">{children}</body>
    </html>
  );
}
