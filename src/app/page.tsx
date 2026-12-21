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
import { LeaderboardSection } from "@/components/site/LeaderboardSection";
import { AnnouncementBanner } from "@/components/gamification/AnnouncementBanner";
import { OfflineGamePromo } from "@/components/site/OfflineGamePromo";
import { ensureSeed, getBoardStats } from "@/db/queries";

/**
 * صفحة الهبوط: بدون بيانات تجريبية ولا دليل الهوية البصرية.
 * الأرقام والمحتوى الحي يُقرأ من PostgreSQL في كل طلب.
 */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let stats = { students: 0, lessons: 0, requests: 0, solved: 0, replies: 0, reactions: 0 };
  try {
    await ensureSeed();
    stats = await getBoardStats();
  } catch (error) {
    console.error("[home] stats unavailable:", error instanceof Error ? error.message : error);
  }

  return (
    <>
      <SiteHeader />
      <main id="main">
        <AnnouncementBanner />
        <Hero stats={stats} />
        <Services />
        <HowItWorks />
        <LatestFromBoard />
        <Features />
        <LeaderboardSection />
        <LearningPathsSection />
        <OfflineGamePromo />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
