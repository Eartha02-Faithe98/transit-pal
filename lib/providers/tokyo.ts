import type { CityProvider } from "./types";

/**
 * 東京 Provider — 混合策略（SDD §4.1）
 * - 站點 / 路線：靜態 JSON (data/tokyo/*.json)
 * - 即時路線：Google Maps Directions API
 * - 末班車：ODPT API
 *
 * TODO(M2): 實作 Tokyo Provider
 */
export const tokyoProvider: CityProvider = {
  cityId: "tokyo",
  searchStations: async () => {
    throw new Error("Not implemented (M2)");
  },
  findRoute: async () => {
    throw new Error("Not implemented (M2)");
  },
  getStation: async () => {
    throw new Error("Not implemented (M2)");
  },
  getLine: async () => {
    throw new Error("Not implemented (M2)");
  },
  calculateFare: async () => {
    throw new Error("Not implemented (M2)");
  },
  getLastTrainInfo: async () => {
    throw new Error("Not implemented (M2)");
  },
};
