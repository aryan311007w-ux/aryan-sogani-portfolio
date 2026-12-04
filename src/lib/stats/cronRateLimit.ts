import "server-only";

export const CRON_COOLDOWN_MS = 60_000;
export const CRON_AUTH_WINDOW_MS = 60_000;
export const MAX_FAILED_AUTH_PER_WINDOW = 10;

const failedAuthAttemptsByIp = new Map<
  string,
  { count: number; windowStartedAt: number }
>();
let lastAuthorizedRefreshAt = 0;

export function checkFailedAuthThrottle(
  clientKey: string,
  nowMs: number = Date.now()
): { throttled: boolean; retryAfterSeconds: number } {
  const entry = failedAuthAttemptsByIp.get(clientKey);
  if (!entry || nowMs - entry.windowStartedAt >= CRON_AUTH_WINDOW_MS) {
    return { throttled: false, retryAfterSeconds: 0 };
  }
  if (entry.count >= MAX_FAILED_AUTH_PER_WINDOW) {
    const remainingMs = CRON_AUTH_WINDOW_MS - (nowMs - entry.windowStartedAt);
    return {
      throttled: true,
      retryAfterSeconds: Math.max(1, Math.ceil(remainingMs / 1000)),
    };
  }
  return { throttled: false, retryAfterSeconds: 0 };
}

export function recordFailedAuthAttempt(
  clientKey: string,
  nowMs: number = Date.now()
): void {
  const entry = failedAuthAttemptsByIp.get(clientKey);
  if (!entry || nowMs - entry.windowStartedAt >= CRON_AUTH_WINDOW_MS) {
    failedAuthAttemptsByIp.set(clientKey, { count: 1, windowStartedAt: nowMs });
    return;
  }
  entry.count += 1;
}

export function clearFailedAuthAttempts(clientKey: string): void {
  failedAuthAttemptsByIp.delete(clientKey);
}

export function checkRefreshCooldown(
  nowMs: number = Date.now()
): { active: boolean; retryAfterSeconds: number } {
  if (lastAuthorizedRefreshAt === 0) {
    return { active: false, retryAfterSeconds: 0 };
  }
  const elapsed = nowMs - lastAuthorizedRefreshAt;
  if (elapsed < CRON_COOLDOWN_MS) {
    return {
      active: true,
      retryAfterSeconds: Math.max(1, Math.ceil((CRON_COOLDOWN_MS - elapsed) / 1000)),
    };
  }
  return { active: false, retryAfterSeconds: 0 };
}

export function markAuthorizedRefreshCompleted(nowMs: number = Date.now()): void {
  lastAuthorizedRefreshAt = nowMs;
}

export function resetCronRateLimitsForTests(): void {
  failedAuthAttemptsByIp.clear();
  lastAuthorizedRefreshAt = 0;
}
