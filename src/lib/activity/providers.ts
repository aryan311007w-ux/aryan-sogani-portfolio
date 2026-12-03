import type { HistoricalPlatformBaseline, SocialLink } from "@/lib/schemas";
import {
  NormalizedPlatformStatsRecordSchema,
  PLATFORM_METRIC_CONFIG,
  type CodingPlatformId,
  type NormalizedPlatformStatsRecord,
  type ProviderCachePolicy,
} from "./schemas";

export interface PlatformStatsProvider {
  readonly platform: CodingPlatformId;
  readonly countingRule: string;
  readonly cachePolicy: ProviderCachePolicy;
  normalizeHistoricalBaseline(
    baseline: HistoricalPlatformBaseline,
    social?: SocialLink
  ): NormalizedPlatformStatsRecord;
}

const CACHE_POLICIES: Record<CodingPlatformId, ProviderCachePolicy> = {
  leetcode: {
    strategy: "nextjs-cache-with-snapshot",
    revalidateSeconds: 21600,
    scheduleHint: "Scheduled 6h Next.js ISR / background snapshot revalidation",
    cacheTag: "stats:leetcode",
  },
  codeforces: {
    strategy: "nextjs-cache-with-snapshot",
    revalidateSeconds: 7200,
    scheduleHint:
      "Scheduled 2h Next.js ISR / cron revalidation (>= 2s API spacing)",
    cacheTag: "stats:codeforces",
  },
  geeksforgeeks: {
    strategy: "isolated-adapter-with-manual-fallback",
    revalidateSeconds: 21600,
    scheduleHint:
      "Scheduled 6h best-effort refresh with verified fallback retention",
    cacheTag: "stats:geeksforgeeks",
  },
};

function createPlatformStatsProvider(
  platform: CodingPlatformId
): PlatformStatsProvider {
  const config = PLATFORM_METRIC_CONFIG[platform];
  const cachePolicy = CACHE_POLICIES[platform];

  return {
    platform,
    countingRule: config.countingRule,
    cachePolicy,
    normalizeHistoricalBaseline(
      baseline: HistoricalPlatformBaseline,
      social?: SocialLink
    ): NormalizedPlatformStatsRecord {
      const solveMetric = baseline.metrics.find((m) =>
        m.label.toLowerCase().includes("solved")
      );
      if (!solveMetric) {
        throw new Error(
          `Missing solved metric inside historical baseline for "${platform}".`
        );
      }

      const ratingMetric =
        platform === "codeforces"
          ? baseline.metrics.find((m) =>
              m.label.toLowerCase().includes("rating")
            )
          : undefined;

      return NormalizedPlatformStatsRecordSchema.parse({
        platform,
        platformName: config.displayName,
        handle: social?.handle ?? baseline.handle,
        profileUrl: social?.url ?? baseline.profileUrl,
        dataState: "historical-fallback",
        solvedCount: solveMetric.numericValue,
        solvedDisplayValue: solveMetric.displayValue,
        qualifier: solveMetric.qualifier,
        countingRule: config.countingRule,
        dailyMetricKind: config.metricKind,
        dailyMetricLabel: config.metricLabel,
        updatedAt: baseline.capturedAt,
        snapshotDate: baseline.snapshotDate,
        lastKnownGoodAt: baseline.capturedAt,
        cacheStatus: "not-configured",
        cachePolicy,
        sourceNote: baseline.sourceNote,
        errorMessage: null,
        secondaryMetric: ratingMetric
          ? {
              label: ratingMetric.label,
              displayValue: ratingMetric.displayValue,
              numericValue: ratingMetric.numericValue,
            }
          : undefined,
      });
    },
  };
}

export const leetcodeStatsProvider = createPlatformStatsProvider("leetcode");
export const codeforcesStatsProvider = createPlatformStatsProvider("codeforces");
export const geeksforgeeksStatsProvider =
  createPlatformStatsProvider("geeksforgeeks");

export const PLATFORM_STATS_PROVIDERS: Record<
  CodingPlatformId,
  PlatformStatsProvider
> = {
  leetcode: leetcodeStatsProvider,
  codeforces: codeforcesStatsProvider,
  geeksforgeeks: geeksforgeeksStatsProvider,
};

export function buildHistoricalProviderSnapshots(
  baselines: readonly HistoricalPlatformBaseline[],
  socials: readonly SocialLink[] = []
): NormalizedPlatformStatsRecord[] {
  const byPlatform = new Map<CodingPlatformId, HistoricalPlatformBaseline>();
  for (const baseline of baselines) {
    if (
      baseline.provider === "leetcode" ||
      baseline.provider === "codeforces" ||
      baseline.provider === "geeksforgeeks"
    ) {
      byPlatform.set(baseline.provider, baseline);
    }
  }

  const socialByPlatform = new Map(socials.map((s) => [s.platform, s]));
  const orderedPlatforms: readonly CodingPlatformId[] = [
    "leetcode",
    "codeforces",
    "geeksforgeeks",
  ];

  return orderedPlatforms.map((platform) => {
    const baseline = byPlatform.get(platform);
    if (!baseline) {
      throw new Error(
        `Missing required historical baseline for coding platform "${platform}".`
      );
    }
    return PLATFORM_STATS_PROVIDERS[platform].normalizeHistoricalBaseline(
      baseline,
      socialByPlatform.get(platform)
    );
  });
}
