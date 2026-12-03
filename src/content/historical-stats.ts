import { z } from "zod";
import {
  HistoricalPlatformBaselineSchema,
  type HistoricalPlatformBaseline,
} from "@/lib/schemas";

const rawHistoricalStats: HistoricalPlatformBaseline[] = [
  {
    provider: "leetcode",
    handle: "whitegalaxy4746",
    profileUrl: "https://leetcode.com/u/whitegalaxy4746/",
    snapshotDate: "2026-11-30",
    capturedAt: "2026-11-30T00:00:00Z",
    isLiveData: false,
    label: "Historical Snapshot (Not Live Data)",
    sourceType: "historical-snapshot",
    sourceNote:
      "Owner-supplied historical LeetCode count as of November 30, 2026; superseded once Milestone 4 live integration runs.",
    metrics: [
      {
        label: "Solved Problems (Historical)",
        displayValue: "168+",
        numericValue: 168,
        qualifier: "at-least",
      },
    ],
  },
  {
    provider: "codeforces",
    handle: "aryan311007w",
    profileUrl: "https://codeforces.com/profile/aryan311007w",
    snapshotDate: "2026-11-30",
    capturedAt: "2026-11-30T00:00:00Z",
    isLiveData: false,
    label: "Historical Snapshot (Not Live Data)",
    sourceType: "historical-snapshot",
    sourceNote:
      "Owner-supplied historical Codeforces rating and solved count as of November 30, 2026; superseded once Milestone 4 live integration runs.",
    metrics: [
      {
        label: "Rating (Historical)",
        displayValue: "1277",
        numericValue: 1277,
        qualifier: "exact",
      },
      {
        label: "Solved Problems (Historical)",
        displayValue: "100+",
        numericValue: 100,
        qualifier: "at-least",
      },
    ],
  },
  {
    provider: "geeksforgeeks",
    handle: "aryan31d2xk",
    profileUrl: "https://www.geeksforgeeks.org/profile/aryan31d2xk",
    snapshotDate: "2026-11-30",
    capturedAt: "2026-11-30T00:00:00Z",
    isLiveData: false,
    label: "Historical Snapshot (Not Live Data)",
    sourceType: "historical-snapshot",
    sourceNote:
      "Owner-supplied historical GeeksforGeeks solved count as of November 30, 2026; not live API data.",
    metrics: [
      {
        label: "Solved Problems (Historical)",
        displayValue: "103+",
        numericValue: 103,
        qualifier: "at-least",
      },
    ],
  },
];

export const HISTORICAL_STATS: HistoricalPlatformBaseline[] = z
  .array(HistoricalPlatformBaselineSchema)
  .parse(rawHistoricalStats);
