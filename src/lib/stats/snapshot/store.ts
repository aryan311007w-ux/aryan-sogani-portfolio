import "server-only";

import { z } from "zod";
import { safeFetchJson } from "@/lib/stats/http";

export const ProviderHealthRecordSchema = z.object({
  lastAttemptAt: z.iso.datetime({ offset: true }).nullable(),
  lastSuccessAt: z.iso.datetime({ offset: true }).nullable(),
  lastStatus: z.enum([
    "fresh",
    "stale",
    "historical-fallback",
    "unavailable",
  ]),
  lastError: z.string().nullable(),
});

export type ProviderHealthRecord = z.infer<typeof ProviderHealthRecordSchema>;

export interface SnapshotStore {
  readonly backend: "upstash-redis" | "in-memory";
  get<T>(key: string, schema: z.ZodType<T>): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
}

const UpstashGetResponseSchema = z.object({
  result: z.string().nullable().optional(),
});

export class InMemorySnapshotStore implements SnapshotStore {
  readonly backend = "in-memory" as const;
  private readonly store = new Map<string, string>();

  async get<T>(key: string, schema: z.ZodType<T>): Promise<T | null> {
    const raw = this.store.get(key);
    if (!raw) return null;
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    this.store.set(key, JSON.stringify(value));
  }
}

export class UpstashRestSnapshotStore implements SnapshotStore {
  readonly backend = "upstash-redis" as const;
  private readonly baseUrl: string;
  private readonly hostname: string;
  private readonly token: string;
  private readonly fallbackMemory: InMemorySnapshotStore;
  private readonly fetchImpl?: typeof fetch;

  constructor(options: {
    url: string;
    token: string;
    fallbackMemory?: InMemorySnapshotStore;
    fetchImpl?: typeof fetch;
  }) {
    const parsed = new URL(options.url);
    if (parsed.protocol !== "https:") {
      throw new Error("UPSTASH_REDIS_REST_URL must use HTTPS.");
    }
    this.baseUrl = options.url.replace(/\/$/, "");
    this.hostname = parsed.hostname;
    this.token = options.token;
    this.fallbackMemory = options.fallbackMemory ?? new InMemorySnapshotStore();
    this.fetchImpl = options.fetchImpl;
  }

  async get<T>(key: string, schema: z.ZodType<T>): Promise<T | null> {
    try {
      const res = await safeFetchJson({
        url: `${this.baseUrl}/get/${encodeURIComponent(key)}`,
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.token}`,
          Accept: "application/json",
        },
        timeoutMs: 3000,
        extraAllowedHosts: [this.hostname],
        fetchImpl: this.fetchImpl,
      });

      const envelope = UpstashGetResponseSchema.safeParse(res.data);
      if (!envelope.success || !envelope.data.result) {
        return this.fallbackMemory.get(key, schema);
      }
      const decoded = schema.safeParse(JSON.parse(envelope.data.result));
      if (decoded.success) {
        await this.fallbackMemory.set(key, decoded.data);
        return decoded.data;
      }
    } catch {
      // Never allow Redis downtime to crash portfolio rendering
    }
    return this.fallbackMemory.get(key, schema);
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    await this.fallbackMemory.set(key, value);
    try {
      const serialized = JSON.stringify(value);
      const path =
        ttlSeconds && ttlSeconds > 0
          ? `/set/${encodeURIComponent(key)}?EX=${Math.round(ttlSeconds)}`
          : `/set/${encodeURIComponent(key)}`;

      await safeFetchJson({
        url: `${this.baseUrl}${path}`,
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "text/plain",
        },
        body: serialized,
        timeoutMs: 3000,
        extraAllowedHosts: [this.hostname],
        fetchImpl: this.fetchImpl,
      });
    } catch {
      // Retain warm in-memory value seamlessly if remote Redis write fails
    }
  }
}

const globalMemoryStore = new InMemorySnapshotStore();

export function createConfiguredSnapshotStore(options?: {
  upstashUrl?: string;
  upstashToken?: string;
  fetchImpl?: typeof fetch;
}): SnapshotStore {
  const url =
    options?.upstashUrl?.trim() ??
    process.env.UPSTASH_REDIS_REST_URL?.trim() ??
    "";
  const token =
    options?.upstashToken?.trim() ??
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ??
    "";

  if (url && token) {
    try {
      return new UpstashRestSnapshotStore({
        url,
        token,
        fallbackMemory: globalMemoryStore,
        fetchImpl: options?.fetchImpl,
      });
    } catch {
      return globalMemoryStore;
    }
  }

  return globalMemoryStore;
}
