import { SiteHeader } from "@/components/site/SiteHeader";
import { Hero } from "@/components/site/Hero";
import { ensureSeed, getBoardStats } from "@/db/queries";
import { Services } from "@/components/site/Services";
import { HowItWorks } from "@/components/site/HowItWorks";
import { LatestFromBoard } from "@/components/site/LatestFromBoard";
import { Features } from "@/components/site/Features";
import { Voices } from "@/components/site/Voices";
import { LearningPathsSection } from "@/components/site/LearningPathsSection";
import { Faq } from "@/components/site/Faq";
import { DesignPreview } from "@/components/site/DesignPreview";
import { FinalCta } from "@/components/site/FinalCta";
import { SiteFooter } from "@/components/site/SiteFooter";

/**
 * صفحة الهبوط: الهوية البصرية الكاملة + شرح الخدمات والمميزات.
 * force-dynamic عشان قسم «من اللوحة دلوقتي» يقرا من PostgreSQL في كل طلب.
 */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeed();
  const stats = await getBoardStats();

  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero stats={stats} />
        <Services />
        <HowItWorks />
        <LatestFromBoard />
        <Features />
        <Voices />
        <LearningPathsSection />
        <Faq />
        <DesignPreview />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
