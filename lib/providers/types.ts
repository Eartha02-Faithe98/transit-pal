/**
 * CityProvider 抽象介面（SDD §7）
 * 各城市實作此介面，路由層只依賴此型別，不依賴具體實作。
 */

export type CityId = "tokyo" | "shanghai";
export type Currency = "JPY" | "CNY";
export type RouteMode = "fastest" | "fewest_transfers" | "cheapest";

export interface MultilingualName {
  zh_TW: string;
  zh_CN?: string;
  ja?: string;
  en: string;
  local_phonetic?: string;
}

export interface Station {
  id: string;
  city: CityId;
  names: MultilingualName;
  coordinates: { lat: number; lng: number };
  lines: string[];
  is_transfer_hub: boolean;
}

export interface Line {
  id: string;
  city: CityId;
  names: Omit<MultilingualName, "local_phonetic">;
  color: string;
  operator: string;
  stations: string[];
  first_train: string;
  last_train: string;
}

export interface Fare {
  amount: number;
  currency: Currency;
  twd_approx: number;
}

export interface LastTrainInfo {
  last_train: string;
  first_train_next_day: string;
  minutes_remaining?: number;
  level: "normal" | "warning" | "critical" | "missed";
}

export interface RouteStep {
  type: "ride" | "transfer" | "walk";
  from_station_id: string;
  to_station_id: string;
  line_id?: string;
  duration_sec: number;
  num_stops?: number;
  platform_hint?: string;
}

export interface RouteSuggestion {
  type: RouteMode;
  total_duration_sec: number;
  transfer_count: number;
  fare: Fare;
  departure_time: string;
  arrival_time: string;
  last_train_warning?: {
    minutes_remaining: number;
    level: "warning" | "critical" | "missed";
  };
  steps: RouteStep[];
}

export interface CityProvider {
  readonly cityId: CityId;

  searchStations(query: string, limit: number): Promise<Station[]>;
  findRoute(
    fromStationId: string,
    toStationId: string,
    departAt: Date,
  ): Promise<RouteSuggestion[]>;
  getStation(id: string): Promise<Station | null>;
  getLine(id: string): Promise<Line | null>;
  calculateFare(fromId: string, toId: string): Promise<Fare>;
  getLastTrainInfo(
    stationId: string,
    lineId: string,
    direction: "up" | "down",
  ): Promise<LastTrainInfo>;
}
