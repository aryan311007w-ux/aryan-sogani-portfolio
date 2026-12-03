import "server-only";

export const DEFAULT_HTTP_TIMEOUT_MS = 6000;
export const DEFAULT_MAX_RESPONSE_BYTES = 4 * 1024 * 1024; // 4 MB safety guard

const ALLOWED_STATIC_HOSTS = new Set<string>([
  "leetcode.com",
  "codeforces.com",
  "authapi.geeksforgeeks.org",
  "practiceapi.geeksforgeeks.org",
  "api.github.com",
]);

export type SafeFetchErrorCode =
  | "DISALLOWED_HOST"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "HTTP_ERROR"
  | "RATE_LIMITED"
  | "RESPONSE_TOO_LARGE"
  | "INVALID_JSON";

export class SafeHttpError extends Error {
  readonly code: SafeFetchErrorCode;
  readonly statusCode: number | null;
  readonly retryAfterSeconds: number | null;

  constructor(
    code: SafeFetchErrorCode,
    message: string,
    options?: {
      statusCode?: number | null;
      retryAfterSeconds?: number | null;
    }
  ) {
    super(message);
    this.name = "SafeHttpError";
    this.code = code;
    this.statusCode = options?.statusCode ?? null;
    this.retryAfterSeconds = options?.retryAfterSeconds ?? null;
  }
}

export interface SafeJsonRequestOptions {
  url: string;
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
  maxBytes?: number;
  extraAllowedHosts?: readonly string[];
  fetchImpl?: typeof fetch;
}

export interface SafeJsonResponse<T = unknown> {
  status: number;
  notModified: boolean;
  data: T | null;
  etag: string | null;
  rateLimitRemaining: number | null;
}

function assertAllowedHost(
  rawUrl: string,
  extraAllowedHosts: readonly string[] = []
): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new SafeHttpError("DISALLOWED_HOST", "Invalid outbound URL.");
  }

  if (parsed.protocol !== "https:") {
    throw new SafeHttpError(
      "DISALLOWED_HOST",
      "Only HTTPS outbound requests are permitted."
    );
  }

  const allowed = new Set([...ALLOWED_STATIC_HOSTS, ...extraAllowedHosts]);
  if (!allowed.has(parsed.hostname)) {
    throw new SafeHttpError(
      "DISALLOWED_HOST",
      `Outbound host "${parsed.hostname}" is not in the allowlist.`
    );
  }

  return parsed;
}

export function sanitizeProviderErrorMessage(error: unknown): string {
  if (error instanceof SafeHttpError) {
    switch (error.code) {
      case "RATE_LIMITED":
        return error.statusCode
          ? `Upstream rate limit (${error.statusCode}).`
          : "Upstream rate limit encountered.";
      case "TIMEOUT":
        return "Upstream request timed out.";
      case "HTTP_ERROR":
        return error.statusCode
          ? `Upstream returned HTTP ${error.statusCode}.`
          : "Upstream returned an HTTP error.";
      case "INVALID_JSON":
        return "Upstream returned non-JSON or unexpected content.";
      case "RESPONSE_TOO_LARGE":
        return "Upstream payload exceeded safe size limit.";
      case "DISALLOWED_HOST":
        return "Blocked unapproved upstream host.";
      case "NETWORK_ERROR":
      default:
        return "Upstream network failure.";
    }
  }
  if (error instanceof Error) {
    // Strip URLs or potential tokens cleanly
    return error.message
      .replace(/https?:\/\/\S+/gi, "[redacted-url]")
      .replace(/(Bearer|token)\s+\S+/gi, "[redacted-credential]")
      .slice(0, 140);
  }
  return "Provider unavailable.";
}

export async function safeFetchJson<T = unknown>(
  options: SafeJsonRequestOptions
): Promise<SafeJsonResponse<T>> {
  const urlObj = assertAllowedHost(options.url, options.extraAllowedHosts);
  const timeoutMs = options.timeoutMs ?? DEFAULT_HTTP_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_RESPONSE_BYTES;
  const fetchFn = options.fetchImpl ?? fetch;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetchFn(urlObj.toString(), {
      method: options.method ?? "GET",
      headers: options.headers,
      body: options.body,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (error) {
    clearTimeout(timer);
    if (error instanceof Error && error.name === "AbortError") {
      throw new SafeHttpError("TIMEOUT", "Request aborted due to timeout.");
    }
    throw new SafeHttpError("NETWORK_ERROR", "Upstream fetch failed.");
  } finally {
    clearTimeout(timer);
  }

  const etag = response.headers.get("etag");
  const rateLimitHeader = response.headers.get("x-ratelimit-remaining");
  const rateLimitRemaining =
    rateLimitHeader !== null && /^\d+$/.test(rateLimitHeader)
      ? Number(rateLimitHeader)
      : null;

  if (response.status === 304) {
    return {
      status: 304,
      notModified: true,
      data: null,
      etag,
      rateLimitRemaining,
    };
  }

  if (response.status === 429 || (response.status === 403 && rateLimitRemaining === 0)) {
    const retryAfter = response.headers.get("retry-after");
    throw new SafeHttpError("RATE_LIMITED", `Rate limited (${response.status}).`, {
      statusCode: response.status,
      retryAfterSeconds:
        retryAfter && /^\d+$/.test(retryAfter) ? Number(retryAfter) : null,
    });
  }

  if (!response.ok) {
    throw new SafeHttpError(
      "HTTP_ERROR",
      `Upstream returned HTTP ${response.status}.`,
      { statusCode: response.status }
    );
  }

  const contentLengthHeader = response.headers.get("content-length");
  if (contentLengthHeader && /^\d+$/.test(contentLengthHeader)) {
    if (Number(contentLengthHeader) > maxBytes) {
      throw new SafeHttpError(
        "RESPONSE_TOO_LARGE",
        "Upstream Content-Length exceeds limit."
      );
    }
  }

  const rawText = await response.text();
  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    throw new SafeHttpError(
      "RESPONSE_TOO_LARGE",
      "Upstream response body exceeds size limit."
    );
  }

  let parsed: T;
  try {
    parsed = JSON.parse(rawText) as T;
  } catch {
    throw new SafeHttpError("INVALID_JSON", "Failed to parse upstream JSON.");
  }

  return {
    status: response.status,
    notModified: false,
    data: parsed,
    etag,
    rateLimitRemaining,
  };
}
