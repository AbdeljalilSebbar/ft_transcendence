import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAfterSeconds: number;
}

const DEFAULT_LLM_LIMIT = 5;
const DEFAULT_LLM_WINDOW_MS = 60000;

const globalStore = globalThis as typeof globalThis & {
  __llmRateLimitStore?: Map<string, number[]>;
  __llmUpstashLimiter?: Ratelimit | null;
};

function getMemoryStore(): Map<string, number[]> {
  if (!globalStore.__llmRateLimitStore) {
    globalStore.__llmRateLimitStore = new Map<string, number[]>();
  }
  return globalStore.__llmRateLimitStore;
}

function getUpstashLimiter(): Ratelimit | null {
  if (globalStore.__llmUpstashLimiter !== undefined) {
    return globalStore.__llmUpstashLimiter;
  }
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      globalStore.__llmUpstashLimiter = new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(DEFAULT_LLM_LIMIT, "60 s"),
        prefix: "llm_ratelimit",
      });
    } catch {
      globalStore.__llmUpstashLimiter = null;
    }
  } else {
    globalStore.__llmUpstashLimiter = null;
  }
  return globalStore.__llmUpstashLimiter;
}

function checkInMemoryRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const store = getMemoryStore();
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (store.get(key) ?? []).filter((ts) => ts > windowStart);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    const resetAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, timestamps);
    return {
      success: false,
      limit,
      remaining: 0,
      resetAfterSeconds,
    };
  }

  timestamps.push(now);
  store.set(key, timestamps);
  return {
    success: true,
    limit,
    remaining: Math.max(0, limit - timestamps.length),
    resetAfterSeconds: Math.ceil(windowMs / 1000),
  };
}

export async function checkLlmRateLimit(
  identifier: string,
  limit = DEFAULT_LLM_LIMIT,
  windowMs = DEFAULT_LLM_WINDOW_MS
): Promise<RateLimitResult> {
  const key = `llm:${identifier}`;
  const upstash = getUpstashLimiter();
  if (upstash && limit === DEFAULT_LLM_LIMIT && windowMs === DEFAULT_LLM_WINDOW_MS) {
    try {
      const result = await upstash.limit(key);
      const resetAfterSeconds = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));
      return {
        success: result.success,
        limit: result.limit,
        remaining: result.remaining,
        resetAfterSeconds,
      };
    } catch {
    }
  }

  return checkInMemoryRateLimit(key, limit, windowMs);
}

export function extractJsonFromLLM(raw: string): string {
  let cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();

  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    cleaned = fenceMatch[1].trim();
  }

  try {
    JSON.parse(cleaned);
    return cleaned;
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const candidate = cleaned.slice(firstBrace, lastBrace + 1);
      JSON.parse(candidate);
      return candidate;
    }

    const firstBracket = cleaned.indexOf("[");
    const lastBracket = cleaned.lastIndexOf("]");
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      const candidate = cleaned.slice(firstBracket, lastBracket + 1);
      JSON.parse(candidate);
      return candidate;
    }

    throw new Error("LLM did not return valid JSON");
  }
}

export function buildRateLimitHeaders(rate: RateLimitResult): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(rate.limit),
    "X-RateLimit-Remaining": String(rate.remaining),
    "Retry-After": String(rate.resetAfterSeconds),
  };
}
