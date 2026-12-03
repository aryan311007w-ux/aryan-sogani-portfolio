import "server-only";

import { PROJECTS } from "@/content/projects";
import { safeFetchJson } from "@/lib/stats/http";
import {
  normalizeGitHubResponses,
  type GitHubStatsEnvelope,
} from "@/lib/stats/normalizers/github";

const GITHUB_API_BASE = "https://api.github.com";

export interface FetchGitHubOptions {
  handle: string;
  previousSnapshot?: GitHubStatsEnvelope | null;
  token?: string;
  fetchImpl?: typeof fetch;
  now?: Date;
  timeoutMs?: number;
}

function getDraftRepoNames(): string[] {
  const draftNames: string[] = [];
  for (const project of PROJECTS) {
    if (project.publicationStatus === "draft") {
      draftNames.push(project.slug);
      draftNames.push("the-unwritten-atlas");
    }
  }
  return draftNames;
}

export async function fetchLiveGitHubStats(
  options: FetchGitHubOptions
): Promise<GitHubStatsEnvelope> {
  const now = options.now ?? new Date();
  const fetchedAtIso = now.toISOString();
  const timeoutMs = options.timeoutMs ?? 5500;
  const serverToken =
    options.token !== undefined
      ? options.token.trim()
      : process.env.GITHUB_TOKEN?.trim() ?? "";

  const baseHeaders: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "developer-hq-stats-client",
  };
  if (serverToken) {
    baseHeaders.Authorization = `Bearer ${serverToken}`;
  }

  const userHeaders: Record<string, string> = { ...baseHeaders };
  if (options.previousSnapshot?.etag) {
    userHeaders["If-None-Match"] = options.previousSnapshot.etag;
  }

  const reposHeaders: Record<string, string> = { ...baseHeaders };
  if (options.previousSnapshot?.reposEtag) {
    reposHeaders["If-None-Match"] = options.previousSnapshot.reposEtag;
  }

  const [userRes, reposRes] = await Promise.all([
    safeFetchJson({
      url: `${GITHUB_API_BASE}/users/${encodeURIComponent(options.handle)}`,
      method: "GET",
      headers: userHeaders,
      timeoutMs,
      fetchImpl: options.fetchImpl,
    }),
    safeFetchJson({
      url: `${GITHUB_API_BASE}/users/${encodeURIComponent(options.handle)}/repos?type=owner&sort=updated&per_page=100`,
      method: "GET",
      headers: reposHeaders,
      timeoutMs,
      fetchImpl: options.fetchImpl,
    }),
  ]);

  if (userRes.notModified && reposRes.notModified && options.previousSnapshot) {
    return {
      ...options.previousSnapshot,
      dataState: "fresh",
      updatedAt: fetchedAtIso,
      cacheStatus: "hit",
      rateLimitRemaining:
        reposRes.rateLimitRemaining ?? userRes.rateLimitRemaining ?? options.previousSnapshot.rateLimitRemaining,
      errorMessage: null,
    };
  }

  if (userRes.notModified || reposRes.notModified) {
    // One changed and one stayed 304 -> refetch the 304 side cleanly without ETag so normalization always has consistent payloads.
    const resolvedUser = userRes.notModified
      ? await safeFetchJson({
          url: `${GITHUB_API_BASE}/users/${encodeURIComponent(options.handle)}`,
          method: "GET",
          headers: baseHeaders,
          timeoutMs,
          fetchImpl: options.fetchImpl,
        })
      : userRes;

    const resolvedRepos = reposRes.notModified
      ? await safeFetchJson({
          url: `${GITHUB_API_BASE}/users/${encodeURIComponent(options.handle)}/repos?type=owner&sort=updated&per_page=100`,
          method: "GET",
          headers: baseHeaders,
          timeoutMs,
          fetchImpl: options.fetchImpl,
        })
      : reposRes;

    return normalizeGitHubResponses({
      userPayload: resolvedUser.data,
      reposPayload: resolvedRepos.data,
      excludedDraftNames: getDraftRepoNames(),
      etag: resolvedUser.etag,
      reposEtag: resolvedRepos.etag,
      rateLimitRemaining:
        resolvedRepos.rateLimitRemaining ?? resolvedUser.rateLimitRemaining,
      authenticatedWithToken: Boolean(serverToken),
      fetchedAtIso,
    });
  }

  return normalizeGitHubResponses({
    userPayload: userRes.data,
    reposPayload: reposRes.data,
    excludedDraftNames: getDraftRepoNames(),
    etag: userRes.etag,
    reposEtag: reposRes.etag,
    rateLimitRemaining:
      reposRes.rateLimitRemaining ?? userRes.rateLimitRemaining,
    authenticatedWithToken: Boolean(serverToken),
    fetchedAtIso,
  });
}
