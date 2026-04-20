/**
 * Places Provider — Google Places API 代理（SDD §4.3）
 * - Text Search / Find Place
 * - 快取：Vercel KV，key = normalized query，TTL 30 天
 *
 * TODO(M2): 實作 Places Provider
 */

export interface PlaceSearchResult {
  id: string;
  name_zh_TW: string;
  original_name: string;
  coordinates: { lat: number; lng: number };
  nearest_stations: Array<{
    station_id: string;
    walk_minutes: number;
  }>;
}

export async function searchPlace(_query: string): Promise<PlaceSearchResult[]> {
  throw new Error("Not implemented (M2)");
}
