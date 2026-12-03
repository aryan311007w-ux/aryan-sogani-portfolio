import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { invalidateStatsCacheTags } from "@/lib/stats/cache/statsCache";
import { refreshAllStatsNow } from "@/lib/stats/service";

export const dynamic = "force-dynamic";

function verifyBearerSecret(
  authorizationHeader: string | null,
  expectedSecret: string | undefined
): { authorized: boolean; misconfigured: boolean } {
  const cleanExpected = expectedSecret?.trim();
  if (!cleanExpected) {
    return { authorized: false, misconfigured: true };
  }
  if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
    return { authorized: false, misconfigured: false };
  }

  const providedToken = authorizationHeader.slice("Bearer ".length).trim();
  if (!providedToken) {
    return { authorized: false, misconfigured: false };
  }

  const expectedDigest = createHash("sha256").update(cleanExpected).digest();
  const providedDigest = createHash("sha256").update(providedToken).digest();
  return {
    authorized: timingSafeEqual(expectedDigest, providedDigest),
    misconfigured: false,
  };
}

async function handleRefresh(request: NextRequest) {
  const auth = verifyBearerSecret(
    request.headers.get("authorization"),
    process.env.CRON_SECRET
  );

  if (auth.misconfigured) {
    return NextResponse.json(
      {
        ok: false,
        error: "CRON_SECRET is not configured on the server.",
      },
      { status: 503 }
    );
  }

  if (!auth.authorized) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized cron refresh request.",
      },
      { status: 401 }
    );
  }

  const result = await refreshAllStatsNow();

  invalidateStatsCacheTags();
  try {
    revalidatePath("/");
  } catch {
    // Safe no-op outside full Next server request context
  }

  return NextResponse.json({
    ok: true,
    refreshedAt: new Date().toISOString(),
    snapshotBackend: result.snapshotBackend,
    aggregate: {
      state: result.showcase.summary.aggregateState,
      displayValue: result.showcase.summary.aggregateDisplayValue,
      syncedPlatforms: result.showcase.summary.syncedPlatforms,
      unsyncedPlatforms: result.showcase.summary.unsyncedPlatforms,
      lastUpdatedAt: result.showcase.summary.lastUpdatedAt,
    },
    providers: {
      leetcode: result.health.leetcode,
      codeforces: result.health.codeforces,
      geeksforgeeks: result.health.geeksforgeeks,
      github: result.health.github,
    },
  });
}

export async function GET(request: NextRequest) {
  return handleRefresh(request);
}

export async function POST(request: NextRequest) {
  return handleRefresh(request);
}
