import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { ConfirmProvider } from "@/components/ui/ConfirmProvider";
import { OG_IMAGE } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url;
const title = `${siteConfig.brand.name} — ${siteConfig.brand.tagline}`;
const description = siteConfig.brand.description;

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s | ${siteConfig.brand.name}`,
  },
  description,
  applicationName: siteConfig.brand.name,
  keywords: ["منصة تعليمية", "الثانوية العامة", "مصر", "شرح دروس", "مذاكرة", "MISSION EDU"],
  authors: [{ name: siteConfig.brand.owner }],
  creator: siteConfig.brand.owner,
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: siteConfig.brand.name,
    locale: "ar_EG",
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: siteConfig.brand.name }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [OG_IMAGE],
  },
  appleWebApp: {
    capable: true,
    title: siteConfig.brand.name,
    statusBarStyle: "default",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#FAF6EE",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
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
      <body className="bg-cream font-alexandria text-ink antialiased">
        <ToastProvider>
          <ConfirmProvider>{children}</ConfirmProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
