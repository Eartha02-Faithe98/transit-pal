import type { CityProvider } from "./types";

/**
 * 上海 Provider — 完全自建（SDD §4.2, §5）
 * - 站點 / 路線 / 邊：靜態 JSON (data/shanghai/*.json)
 * - 即時路線：自建 Dijkstra 演算法 (lib/routing/dijkstra.ts)
 * - 票價：里程計價規則引擎
 *
 * TODO(M3): 實作 Shanghai Provider
 */
export const shanghaiProvider: CityProvider = {
  cityId: "shanghai",
  searchStations: async () => {
    throw new Error("Not implemented (M3)");
  },
  findRoute: async () => {
    throw new Error("Not implemented (M3)");
  },
  getStation: async () => {
    throw new Error("Not implemented (M3)");
  },
  getLine: async () => {
    throw new Error("Not implemented (M3)");
  },
  calculateFare: async () => {
    throw new Error("Not implemented (M3)");
  },
  getLastTrainInfo: async () => {
    throw new Error("Not implemented (M3)");
  },
};
