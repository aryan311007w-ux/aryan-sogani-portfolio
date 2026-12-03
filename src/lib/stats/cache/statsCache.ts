import "server-only";

import { revalidateTag, unstable_cache } from "next/cache";

export const STATS_CACHE_TTL_SECONDS = {
  leetcode: 21600, // 6 hours
  codeforces: 7200, // 2 hours
  geeksforgeeks: 21600, // 6 hours
  github: 43200, // 12 hours
} as const;

export const STATS_CACHE_TAGS = {
  all: "stats:all",
  leetcode: "stats:leetcode",
  codeforces: "stats:codeforces",
  geeksforgeeks: "stats:geeksforgeeks",
  github: "stats:github",
} as const;

export async function runWithNextCache<T>(
  keyParts: string[],
  tags: string[],
  revalidateSeconds: number,
  loader: () => Promise<T>
): Promise<T> {
  try {
    const cachedFn = unstable_cache(loader, keyParts, {
      tags,
      revalidate: revalidateSeconds,
    });
    return await cachedFn();
  } catch (error) {
    // When running outside Next.js request/build cache context (e.g., node:test),
    // execute loader directly instead of failing on missing incrementalCache.
    if (
      error instanceof Error &&
      error.message.includes("incrementalCache")
    ) {
      return loader();
    }
    throw error;
  }
}

export function invalidateStatsCacheTags(
  tags: readonly string[] = [
    STATS_CACHE_TAGS.all,
    STATS_CACHE_TAGS.leetcode,
    STATS_CACHE_TAGS.codeforces,
    STATS_CACHE_TAGS.geeksforgeeks,
    STATS_CACHE_TAGS.github,
  ]
): void {
  for (const tag of tags) {
    try {
      // Next.js 16 requires two arguments: (tag, profile)
      revalidateTag(tag, "max");
    } catch {
      // Safe no-op outside Next.js server action / route handler runtime
    }
  }
}
