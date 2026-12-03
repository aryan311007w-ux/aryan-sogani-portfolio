import { HomePageContent } from "@/components/portfolio/HomePageContent";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { buildProductionProblemSolvingData } from "@/lib/activity";
import { getLivePortfolioStatistics } from "@/lib/stats/service";

export const revalidate = 7200; // Revalidate ISR home snapshot at most every 2 hours (Codeforces TTL)

export default async function HomePage() {
  let showcaseData = buildProductionProblemSolvingData(
    PORTFOLIO_DATASET.historicalBaselines,
    PORTFOLIO_DATASET.profile.socials
  );
  let githubStats = null;

  try {
    const liveBundle = await getLivePortfolioStatistics();
    showcaseData = liveBundle.showcase;
    githubStats = liveBundle.github;
  } catch {
    // Graceful cold fallback ensures HomePage renders deterministically even if upstream APIs fail.
  }

  return (
    <HomePageContent
      dataset={PORTFOLIO_DATASET}
      problemSolvingData={showcaseData}
      githubStats={githubStats}
    />
  );
}
