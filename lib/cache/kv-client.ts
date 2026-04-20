/**
 * Vercel KV 快取客戶端（SDD §9.2）
 *
 * Key 格式 / TTL:
 * - station:{city}:{query}               24h
 * - route:{city}:{from}:{to}:{hourBucket} 1h
 * - place:{query}                        30d
 * - last-train:{station}:{line}           7d
 *
 * TODO(M2): 接入 @vercel/kv 並實作 get/set/withCache helper
 */

export interface CacheClient {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSec: number): Promise<void>;
}

export function getCacheClient(): CacheClient {
  throw new Error("Not implemented (M2)");
}
