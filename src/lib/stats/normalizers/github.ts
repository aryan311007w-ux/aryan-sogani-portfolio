import { z } from "zod";
import { ACTIVITY_TIMEZONE } from "@/lib/activity";

export const GitHubUserApiSchema = z.object({
  login: z.string().min(1),
  name: z.string().nullable().optional(),
  html_url: z.url(),
  bio: z.string().nullable().optional(),
  public_repos: z.number().int().nonnegative(),
  followers: z.number().int().nonnegative(),
  following: z.number().int().nonnegative(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export const GitHubRepoApiSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  full_name: z.string().min(1).optional(),
  html_url: z.url(),
  description: z.string().nullable(),
  language: z.string().nullable(),
  stargazers_count: z.number().int().nonnegative(),
  forks_count: z.number().int().nonnegative(),
  fork: z.boolean(),
  archived: z.boolean().optional().default(false),
  updated_at: z.iso.datetime({ offset: true }),
  pushed_at: z.iso.datetime({ offset: true }).nullable(),
});

export const GitHubRepoSummarySchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  url: z.url(),
  description: z.string().nullable(),
  language: z.string().nullable(),
  stars: z.number().int().nonnegative(),
  forks: z.number().int().nonnegative(),
  isFork: z.boolean(),
  updatedAt: z.iso.datetime({ offset: true }),
});

export const GitHubStatsEnvelopeSchema = z.object({
  platform: z.literal("github"),
  handle: z.string().min(1),
  profileUrl: z.url(),
  dataState: z.enum(["fresh", "stale", "unavailable"]),
  timezone: z.literal(ACTIVITY_TIMEZONE),
  updatedAt: z.iso.datetime({ offset: true }).nullable(),
  lastKnownGoodAt: z.iso.datetime({ offset: true }).nullable(),
  authenticatedWithToken: z.boolean(),
  etag: z.string().nullable(),
  reposEtag: z.string().nullable(),
  rateLimitRemaining: z.number().int().nonnegative().nullable(),
  cacheStatus: z.enum(["not-configured", "hit", "miss", "stale"]),
  errorMessage: z.string().nullable(),
  disclosure: z.string().min(10),
  profile: z
    .object({
      name: z.string().nullable(),
      bio: z.string().nullable(),
      publicRepos: z.number().int().nonnegative(),
      followers: z.number().int().nonnegative(),
      following: z.number().int().nonnegative(),
      createdAt: z.iso.datetime({ offset: true }),
      profileUpdatedAt: z.iso.datetime({ offset: true }),
    })
    .nullable(),
  repositories: z.array(GitHubRepoSummarySchema),
});

export type GitHubRepoSummary = z.infer<typeof GitHubRepoSummarySchema>;
export type GitHubStatsEnvelope = z.infer<typeof GitHubStatsEnvelopeSchema>;

export function normalizeGitHubResponses(input: {
  userPayload: unknown;
  reposPayload: unknown;
  excludedDraftNames?: readonly string[];
  etag?: string | null;
  reposEtag?: string | null;
  rateLimitRemaining?: number | null;
  authenticatedWithToken: boolean;
  fetchedAtIso: string;
}): GitHubStatsEnvelope {
  const user = GitHubUserApiSchema.parse(input.userPayload);
  const rawRepos = z.array(GitHubRepoApiSchema).parse(input.reposPayload);

  const excludedSet = new Set(
    (input.excludedDraftNames ?? []).map((s) => s.toLowerCase())
  );

  const selectedRepos: GitHubRepoSummary[] = rawRepos
    .filter((repo) => !repo.archived)
    .filter((repo) => !excludedSet.has(repo.name.toLowerCase()))
    .sort((a, b) => {
      if (b.stargazers_count !== a.stargazers_count) {
        return b.stargazers_count - a.stargazers_count;
      }
      return (b.pushed_at ?? b.updated_at).localeCompare(
        a.pushed_at ?? a.updated_at
      );
    })
    .slice(0, 6)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      url: repo.html_url,
      description: repo.description,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      isFork: repo.fork,
      updatedAt: repo.pushed_at ?? repo.updated_at,
    }));

  return GitHubStatsEnvelopeSchema.parse({
    platform: "github",
    handle: user.login,
    profileUrl: user.html_url,
    dataState: "fresh",
    timezone: ACTIVITY_TIMEZONE,
    updatedAt: input.fetchedAtIso,
    lastKnownGoodAt: input.fetchedAtIso,
    authenticatedWithToken: input.authenticatedWithToken,
    etag: input.etag ?? null,
    reposEtag: input.reposEtag ?? null,
    rateLimitRemaining: input.rateLimitRemaining ?? null,
    cacheStatus: "miss",
    errorMessage: null,
    disclosure:
      "Public GitHub REST repository metrics shown directly below. No synthetic 365-day commit heatmap is fabricated from unauthenticated 90-day REST events.",
    profile: {
      name: user.name ?? null,
      bio: user.bio ?? null,
      publicRepos: user.public_repos,
      followers: user.followers,
      following: user.following,
      createdAt: user.created_at,
      profileUpdatedAt: user.updated_at,
    },
    repositories: selectedRepos,
  });
}

export function createUnavailableGitHubEnvelope(input: {
  handle: string;
  profileUrl: string;
  errorMessage: string;
}): GitHubStatsEnvelope {
  return GitHubStatsEnvelopeSchema.parse({
    platform: "github",
    handle: input.handle,
    profileUrl: input.profileUrl,
    dataState: "unavailable",
    timezone: ACTIVITY_TIMEZONE,
    updatedAt: null,
    lastKnownGoodAt: null,
    authenticatedWithToken: false,
    etag: null,
    reposEtag: null,
    rateLimitRemaining: null,
    cacheStatus: "miss",
    errorMessage: input.errorMessage,
    disclosure:
      "GitHub REST API is currently unavailable; failures are never reported as zero repositories.",
    profile: null,
    repositories: [],
  });
}
