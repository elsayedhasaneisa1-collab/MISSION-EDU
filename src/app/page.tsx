import { SiteHeader } from "@/components/site/SiteHeader";
import { Hero } from "@/components/site/Hero";
import { Services } from "@/components/site/Services";
import { HowItWorks } from "@/components/site/HowItWorks";
import { LatestFromBoard } from "@/components/site/LatestFromBoard";
import { Features } from "@/components/site/Features";
import { LearningPathsSection } from "@/components/site/LearningPathsSection";
import { Faq } from "@/components/site/Faq";
import { FinalCta } from "@/components/site/FinalCta";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ensureSeed, getBoardStats } from "@/db/queries";

/**
 * صفحة الهبوط: بدون بيانات تجريبية ولا دليل الهوية البصرية.
 * الأرقام والمحتوى الحي يُقرأ من PostgreSQL في كل طلب.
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
        <LearningPathsSection />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
