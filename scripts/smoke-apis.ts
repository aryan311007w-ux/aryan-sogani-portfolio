import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { buildProductionProblemSolvingData } from "@/lib/activity";
import { getLivePortfolioStatistics } from "@/lib/stats/service";
import { InMemorySnapshotStore } from "@/lib/stats/snapshot/store";

/**
 * Manual real API verification script (`npm run smoke:apis`).
 * Excluded from routine offline CI (`npm test`); validates live public
 * LeetCode, Codeforces (serialized >= 2s spacing), GeeksforGeeks, and GitHub responses.
 */
async function main() {
  const start = Date.now();
  const store = new InMemorySnapshotStore();

  console.log("[smoke:apis] Running live public API probe across LeetCode, Codeforces, GFG, and GitHub...");

  const bundle = await getLivePortfolioStatistics({
    store,
    bypassCache: true,
  });

  const elapsedMs = Date.now() - start;
  const fallbackRef = buildProductionProblemSolvingData(
    PORTFOLIO_DATASET.historicalBaselines,
    PORTFOLIO_DATASET.profile.socials
  );

  console.log(
    JSON.stringify(
      {
        elapsedMs,
        snapshotBackend: bundle.snapshotBackend,
        aggregate: {
          state: bundle.showcase.summary.aggregateState,
          displayValue: bundle.showcase.summary.aggregateDisplayValue,
          historicalFallbackBaseline: fallbackRef.summary.aggregateDisplayValue,
          lastUpdatedAt: bundle.showcase.summary.lastUpdatedAt,
          syncedPlatforms: bundle.showcase.summary.syncedPlatforms,
          unsyncedPlatforms: bundle.showcase.summary.unsyncedPlatforms,
          hasAnyDailyData: bundle.showcase.hasAnyDailyData,
          activeDailySlots: bundle.showcase.days.filter(
            (d) => d.activePlatformCount > 0
          ).length,
        },
        platforms: bundle.showcase.summary.platforms.map((p) => ({
          platform: p.platform,
          state: p.dataState,
          solved: p.solvedDisplayValue,
          difficultyBreakdown: p.difficultyBreakdown ?? null,
          historyCompleteness: p.historyCompleteness ?? null,
          secondaryMetric: p.secondaryMetric ?? null,
          updatedAt: p.updatedAt,
          errorMessage: p.errorMessage,
        })),
        github: {
          dataState: bundle.github.dataState,
          publicRepos: bundle.github.profile?.publicRepos ?? null,
          followers: bundle.github.profile?.followers ?? null,
          reposReturned: bundle.github.repositories.length,
          etagPresent: Boolean(bundle.github.etag),
          rateLimitRemaining: bundle.github.rateLimitRemaining,
          errorMessage: bundle.github.errorMessage,
        },
        health: bundle.health,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error("[smoke:apis] Failed:", error);
  process.exit(1);
});
