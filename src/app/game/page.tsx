import { MissionDashGame } from "@/components/game/MissionDashGame";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "لعبة سبرنت المذاكرة — أوفلاين",
  "لعبة أوفلاين مسلية وسهلة لطلاب MISSION EDU: اقفز فوق المشتتات ولمّ النقاط في استراحتك أو لما النت يقطع.",
);

export default function GamePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="relative overflow-hidden bg-cream px-4 py-8 sm:px-6 sm:py-12">
        <div className="dot-pattern pointer-events-none absolute inset-0 text-ink opacity-[0.05]" aria-hidden="true" />
        <div className="relative">
          <MissionDashGame />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
