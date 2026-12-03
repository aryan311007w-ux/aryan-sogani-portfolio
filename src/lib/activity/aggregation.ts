import type { HistoricalPlatformBaseline, SocialLink } from "@/lib/schemas";
import {
  buildRollingCalendarModel,
  formatLongHumanDate,
  HISTORICAL_SNAPSHOT_ANCHOR_DATE,
  isoTimestampToKolkataDateKey,
} from "./dates";
import { buildHistoricalProviderSnapshots } from "./providers";
import {
  CrossPlatformActivityDaySchema,
  DynamicProblemSolvingSummarySchema,
  NormalizedPlatformStatsRecordSchema,
  PLATFORM_METRIC_CONFIG,
  PlatformActivityDayListSchema,
  type AggregateDataState,
  type CodingPlatformId,
  type CrossPlatformActivityDay,
  type DynamicProblemSolvingSummary,
  type NormalizedPlatformStatsRecord,
  type PlatformActivityDay,
  type PlatformDailyCellState,
  type ProviderSyncState,
} from "./schemas";

const PLATFORM_ORDER: readonly CodingPlatformId[] = [
  "leetcode",
  "codeforces",
  "geeksforgeeks",
];

function buildDynamicDisclosure(input: {
  aggregateState: AggregateDataState;
  aggregateDisplayValue: string;
  syncedRecords: readonly NormalizedPlatformStatsRecord[];
  unsyncedPlatforms: readonly CodingPlatformId[];
  snapshotHumanDate: string | null;
}): string {
  const {
    aggregateState,
    aggregateDisplayValue,
    syncedRecords,
    unsyncedPlatforms,
    snapshotHumanDate,
  } = input;

  if (aggregateState === "unavailable") {
    return "All three coding platform providers are unavailable and no verified fallback counts were supplied. Failures are never displayed as zero solves.";
  }

  const partsList = syncedRecords
    .map((p) => `${p.platformName} (${p.solvedDisplayValue})`)
    .join(", ");

  const nonDedupNote =
    "This aggregate reflects platform-reported solves rather than deduplicated unique questions across platforms, because identical problems may appear on multiple sites.";

  if (aggregateState === "partial") {
    const missingNames = unsyncedPlatforms
      .map((id) => PLATFORM_METRIC_CONFIG[id].displayName)
      .join(", ");
    return `Partial platform-reported total (${aggregateDisplayValue}) calculated from synchronized platforms: ${partsList}. Unavailable/unsynced platform(s) excluded (never treated as 0): ${missingNames}. ${nonDedupNote}`;
  }

  if (aggregateState === "stale") {
    return `Last-known-good cached total (${aggregateDisplayValue}) summed across ${partsList} while one or more providers serve stale snapshots. ${nonDedupNote}`;
  }

  if (aggregateState === "historical-fallback") {
    return `Historical baseline (${aggregateDisplayValue}) summing platform-reported solves across ${partsList}${snapshotHumanDate ? ` recorded on ${snapshotHumanDate}` : ""}. Automatically superseded once live Milestone 5 providers synchronize. ${nonDedupNote}`;
  }

  return `Live platform-reported total (${aggregateDisplayValue}) dynamically calculated from verified ${partsList} statistics. ${nonDedupNote}`;
}

export function resolveDynamicProblemSolvingSummary(
  rawRecords: readonly NormalizedPlatformStatsRecord[]
): DynamicProblemSolvingSummary {
  const byPlatform = new Map<CodingPlatformId, NormalizedPlatformStatsRecord>();

  for (const raw of rawRecords) {
    const parsed = NormalizedPlatformStatsRecordSchema.parse(raw);
    if (byPlatform.has(parsed.platform)) {
      throw new Error(
        `Duplicate normalized stats record for platform "${parsed.platform}".`
      );
    }
    byPlatform.set(parsed.platform, parsed);
  }

  const orderedPlatforms: NormalizedPlatformStatsRecord[] = [];
  for (const platform of PLATFORM_ORDER) {
    const record = byPlatform.get(platform);
    if (!record) {
      throw new Error(
        `Missing required normalized stats record for platform "${platform}".`
      );
    }
    orderedPlatforms.push(record);
  }

  const syncedRecords = orderedPlatforms.filter(
    (p) => p.dataState !== "unavailable" && p.solvedCount !== null
  );
  const syncedPlatforms = syncedRecords.map((p) => p.platform);
  const unsyncedPlatforms = orderedPlatforms
    .filter((p) => p.dataState === "unavailable" || p.solvedCount === null)
    .map((p) => p.platform);
  const stalePlatforms = orderedPlatforms
    .filter((p) => p.dataState === "stale")
    .map((p) => p.platform);
  const freshCount = orderedPlatforms.filter(
    (p) => p.dataState === "fresh"
  ).length;
  const historicalCount = orderedPlatforms.filter(
    (p) => p.dataState === "historical-fallback"
  ).length;

  let aggregateState: AggregateDataState;
  if (syncedRecords.length === 0) {
    aggregateState = "unavailable";
  } else if (unsyncedPlatforms.length > 0) {
    aggregateState = "partial";
  } else if (stalePlatforms.length > 0) {
    aggregateState = "stale";
  } else if (historicalCount === PLATFORM_ORDER.length) {
    aggregateState = "historical-fallback";
  } else if (freshCount === PLATFORM_ORDER.length) {
    aggregateState = "fresh";
  } else {
    // Mixed fresh + historical fallback without failures behaves honestly as partial/stale
    aggregateState = stalePlatforms.length > 0 ? "stale" : "partial";
  }

  const aggregateCount =
    syncedRecords.length === 0
      ? null
      : syncedRecords.reduce((acc, p) => acc + (p.solvedCount ?? 0), 0);

  const hasAtLeastQualifier = syncedRecords.some(
    (p) => p.qualifier === "at-least"
  );

  const aggregateDisplayValue =
    aggregateCount === null
      ? "Unavailable"
      : hasAtLeastQualifier || aggregateState === "partial"
        ? `${aggregateCount}+`
        : String(aggregateCount);

  const timestampCandidates = syncedRecords
    .map((p) => p.updatedAt)
    .filter((ts): ts is string => typeof ts === "string")
    .sort();
  const lastUpdatedAt =
    timestampCandidates[timestampCandidates.length - 1] ?? null;

  const snapshotDate =
    aggregateState === "historical-fallback"
      ? orderedPlatforms[0]?.snapshotDate ?? HISTORICAL_SNAPSHOT_ANCHOR_DATE
      : lastUpdatedAt
        ? isoTimestampToKolkataDateKey(lastUpdatedAt)
        : null;

  const snapshotHumanDate = snapshotDate
    ? formatLongHumanDate(snapshotDate)
    : null;

  const cacheRevalidationSummary =
    aggregateState === "fresh"
      ? "Next.js server cache + tag revalidation active across all three platform providers."
      : aggregateState === "stale"
        ? "Serving retained cached snapshot on stale TTL; scheduled revalidation retries on next interval."
        : aggregateState === "partial"
          ? "Partial sync active: unavailable platform excluded from sum while synchronized providers remain cached."
          : aggregateState === "historical-fallback"
            ? "Scheduled ISR cache and platform providers configured for Milestone 5; currently displaying November 30, 2026 historical baseline."
            : "All live platform providers unavailable and no snapshot fallback available.";

  const honestyDisclosure = buildDynamicDisclosure({
    aggregateState,
    aggregateDisplayValue,
    syncedRecords,
    unsyncedPlatforms,
    snapshotHumanDate,
  });

  return DynamicProblemSolvingSummarySchema.parse({
    aggregateState,
    aggregateCount,
    aggregateDisplayValue,
    aggregateLabel: "Platform-reported solves",
    crossPlatformDeduplication: false,
    syncedPlatforms,
    unsyncedPlatforms,
    stalePlatforms,
    lastUpdatedAt,
    snapshotDate,
    snapshotHumanDate,
    isLiveSynchronized: freshCount === PLATFORM_ORDER.length,
    activeLiveTotalProviders: freshCount,
    cacheRevalidationSummary,
    honestyDisclosure,
    platforms: orderedPlatforms,
  });
}

export function computeHistoricalProblemSolvingSummary(
  baselines: readonly HistoricalPlatformBaseline[],
  options?: {
    socials?: readonly SocialLink[];
    overrides?: Partial<
      Record<
        CodingPlatformId,
        Partial<
          Pick<
            NormalizedPlatformStatsRecord,
            | "dataState"
            | "solvedCount"
            | "solvedDisplayValue"
            | "qualifier"
            | "updatedAt"
            | "snapshotDate"
            | "lastKnownGoodAt"
            | "cacheStatus"
            | "errorMessage"
            | "secondaryMetric"
          >
        >
      >
    >;
  }
): DynamicProblemSolvingSummary {
  const historicalRecords = buildHistoricalProviderSnapshots(
    baselines,
    options?.socials ?? []
  );

  const mergedRecords = historicalRecords.map((record) => {
    const override = options?.overrides?.[record.platform];
    if (!override) return record;
    const nextState = override.dataState ?? record.dataState;
    const nextCount =
      nextState === "unavailable"
        ? null
        : override.solvedCount !== undefined
          ? override.solvedCount
          : record.solvedCount;
    const nextQualifier =
      nextState === "unavailable"
        ? "unavailable"
        : override.qualifier ?? (override.solvedCount !== undefined ? "exact" : record.qualifier);
    const nextDisplay =
      nextState === "unavailable"
        ? "Unavailable"
        : override.solvedDisplayValue ??
          (nextCount !== null
            ? nextQualifier === "at-least"
              ? `${nextCount}+`
              : String(nextCount)
            : record.solvedDisplayValue);

    return NormalizedPlatformStatsRecordSchema.parse({
      ...record,
      ...override,
      dataState: nextState,
      solvedCount: nextCount,
      qualifier: nextQualifier,
      solvedDisplayValue: nextDisplay,
    });
  });

  return resolveDynamicProblemSolvingSummary(mergedRecords);
}

export interface AggregateDailyActivityInput {
  days: readonly PlatformActivityDay[];
  providers: Record<CodingPlatformId, ProviderSyncState>;
  endDateKey?: string;
  totalDays?: number;
}

export function aggregatePlatformActivityDays(
  input: AggregateDailyActivityInput
): CrossPlatformActivityDay[] {
  const validatedDays = PlatformActivityDayListSchema.parse(input.days);
  const calendar = buildRollingCalendarModel(
    input.endDateKey ?? HISTORICAL_SNAPSHOT_ANCHOR_DATE,
    input.totalDays ?? 365
  );

  const byPlatformAndDate = new Map<string, PlatformActivityDay>();
  for (const day of validatedDays) {
    byPlatformAndDate.set(`${day.platform}:${day.date}`, day);
  }

  const buildPlatformCell = (
    platform: CodingPlatformId,
    dateKey: string
  ): PlatformDailyCellState => {
    const config = PLATFORM_METRIC_CONFIG[platform];
    const providerState = input.providers[platform];
    const record = byPlatformAndDate.get(`${platform}:${dateKey}`);

    if (record) {
      if (!record.available) {
        return {
          value: null,
          metricKind: config.metricKind,
          metricLabel: config.metricLabel,
          available: false,
          source: record.source,
          fetchedAt: record.fetchedAt,
        };
      }
      return {
        value: record.value,
        metricKind: config.metricKind,
        metricLabel: config.metricLabel,
        available: true,
        source: record.source,
        fetchedAt: record.fetchedAt,
      };
    }

    if (providerState.available) {
      return {
        value: 0,
        metricKind: config.metricKind,
        metricLabel: config.metricLabel,
        available: true,
        source: providerState.status,
        fetchedAt: providerState.syncedAt,
      };
    }

    // Missing or unsynced provider data must never fabricate zero solved problems.
    return {
      value: null,
      metricKind: config.metricKind,
      metricLabel: config.metricLabel,
      available: false,
      source: providerState.status,
      fetchedAt: providerState.syncedAt,
    };
  };

  return calendar.slots.map((slot) => {
    const leetcode = buildPlatformCell("leetcode", slot.date);
    const codeforces = buildPlatformCell("codeforces", slot.date);
    const geeksforgeeks = buildPlatformCell("geeksforgeeks", slot.date);

    let activePlatformCount = 0;
    if (leetcode.available && leetcode.value !== null && leetcode.value > 0) {
      activePlatformCount += 1;
    }
    if (
      codeforces.available &&
      codeforces.value !== null &&
      codeforces.value > 0
    ) {
      activePlatformCount += 1;
    }
    if (
      geeksforgeeks.available &&
      geeksforgeeks.value !== null &&
      geeksforgeeks.value > 0
    ) {
      activePlatformCount += 1;
    }

    return CrossPlatformActivityDaySchema.parse({
      date: slot.date,
      activePlatformCount,
      leetcode,
      codeforces,
      geeksforgeeks,
    });
  });
}
