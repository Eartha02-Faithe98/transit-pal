# SDD — 中日地鐵旅遊助手 (TransitPal)

> Software Design Document
> 版本：v1.0 (MVP)
> 對應 PRD：v1.0
> 最後更新：2026-04-20

---

## 1. 架構總覽

```
┌───────────────────────────────────────────────────────────┐
│                     Browser (使用者端)                     │
│  ┌──────────────────────────────────────────────────────┐ │
│  │  Next.js App (SSR/SSG 混合)                          │ │
│  │  ├─ Pages (App Router)                               │ │
│  │  ├─ React Components (shadcn/ui + Tailwind)          │ │
│  │  └─ localStorage (收藏路線、快取景點)                │ │
│  └──────────────────────────────────────────────────────┘ │
└──────────────────┬────────────────────────────────────────┘
                   │ HTTPS
                   ▼
┌───────────────────────────────────────────────────────────┐
│               Next.js API Routes (BFF 層)                 │
│  ┌──────────────────────────────────────────────────────┐ │
│  │  /api/route/search     ← 路線查詢                    │ │
│  │  /api/stations/search  ← 站名/景點自動完成           │ │
│  │  /api/places/nearby    ← 景點最近車站                │ │
│  │  /api/fares/calculate  ← 票價試算                    │ │
│  └──────────────────────────────────────────────────────┘ │
│                         │                                 │
│           ┌─────────────┼─────────────┐                   │
│           ▼             ▼             ▼                   │
│   ┌────────────┐ ┌────────────┐ ┌────────────┐            │
│   │ Tokyo      │ │ Shanghai   │ │ Places     │            │
│   │ Provider   │ │ Provider   │ │ Provider   │            │
│   └─────┬──────┘ └─────┬──────┘ └─────┬──────┘            │
└─────────┼──────────────┼──────────────┼───────────────────┘
          │              │              │
          ▼              ▼              ▼
   ┌────────────┐ ┌────────────┐ ┌────────────┐
   │ ODPT API   │ │ 本地 JSON  │ │ Google     │
   │ + GMaps    │ │ + 自建     │ │ Places API │
   │            │ │ Routing    │ │            │
   └────────────┘ └────────────┘ └────────────┘
```

### 關鍵設計原則
1. **Provider 模式**：每個城市一個 Provider，實作統一介面，降低差異化城市資料源的複雜度
2. **BFF (Backend For Frontend)**：所有外部 API 透過 Next.js API Routes 代理，避免 API key 外洩
3. **靜態優先**：站點、路線、票價等低頻變動資料採靜態 JSON，透過 build-time 打包
4. **快取優先**：所有對外 API 呼叫透過 Vercel KV (免費層) 快取

---

## 2. 技術棧

| 層級 | 技術 | 版本 | 用途 |
|---|---|---|---|
| Framework | Next.js | 14+ (App Router) | SSR/SSG + API Routes |
| Language | TypeScript | 5+ | 型別安全 |
| UI Library | React | 18+ | |
| CSS | Tailwind CSS | 3+ | 原子化 CSS |
| Components | shadcn/ui | latest | 現成元件 |
| Icons | lucide-react | latest | Icon 庫 |
| Maps | Leaflet + OpenStreetMap | 1.9+ | 路線圖顯示（免費） |
| Form | react-hook-form + zod | latest | 輸入驗證 |
| State | React Context + SWR | latest | 伺服器狀態快取 |
| Testing | Vitest + Playwright | latest | 單元/E2E 測試 |
| Deployment | Vercel (Hobby 方案) | — | 免費部署 |
| Cache | Vercel KV / Edge Config | — | API 快取（免費層） |
| Analytics | Vercel Analytics | — | 效能監控（免費） |

### 為什麼這個組合
- **Next.js + Vercel**：部署免費、零設定、CDN 自動配發
- **shadcn/ui**：複製貼上式元件庫，可自訂且不綁架專案
- **SWR**：內建快取、重試、revalidation，省去大量樣板碼
- **Leaflet 而非 GMaps JS**：地圖顯示免費不限額度

---

## 3. 資料模型

### 3.1 站點 (Station)
```typescript
interface Station {
  id: string;                    // 例: "tokyo-shinjuku" (城市-英文名)
  city: "tokyo" | "shanghai";
  names: {
    zh_TW: string;               // 繁中（優先）
    zh_CN?: string;              // 簡中
    ja?: string;                 // 日文原文（漢字 + 假名）
    en: string;                  // 英文羅馬字
    local_phonetic?: string;     // 當地注音（日文假名、拼音）
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  lines: string[];               // 例: ["jy", "cj", "marunouchi"]
  exits?: Exit[];                // 出口資訊（P1 功能用）
  is_transfer_hub: boolean;      // 是否為複雜轉乘站
}
```

### 3.2 路線 (Line)
```typescript
interface Line {
  id: string;                    // 例: "marunouchi"
  city: "tokyo" | "shanghai";
  names: {
    zh_TW: string;               // "丸之內線"
    zh_CN?: string;
    ja?: string;
    en: string;
  };
  color: string;                 // HEX 色碼 "#F62E36"
  operator: string;              // 經營業者（Tokyo Metro, JR, 上海地鐵）
  stations: string[];            // 依順序排列的站 ID 陣列
  first_train: string;           // 首班車 "05:00"
  last_train: string;            // 末班車 "00:30"
}
```

### 3.3 路段 (Edge) — 用於路由引擎
```typescript
interface Edge {
  from_station: string;
  to_station: string;
  line_id: string;
  duration_sec: number;          // 行駛時間（秒）
  fare: number;                  // 該段票價（當地幣別最小單位）
}
```

### 3.4 轉乘 (Transfer)
```typescript
interface Transfer {
  station_id: string;
  from_line: string;
  to_line: string;
  walk_duration_sec: number;     // 站內步行時間
  requires_exit: boolean;        // 是否需要出站轉乘（影響票價）
}
```

### 3.5 路線建議 (RouteSuggestion)
```typescript
interface RouteSuggestion {
  type: "fastest" | "fewest_transfers" | "cheapest";
  total_duration_sec: number;
  transfer_count: number;
  fare: {
    amount: number;
    currency: "JPY" | "CNY";
    twd_approx: number;          // 約略台幣換算
  };
  departure_time: string;        // ISO 8601
  arrival_time: string;
  last_train_warning?: {
    minutes_remaining: number;
    level: "warning" | "critical" | "missed";
  };
  steps: RouteStep[];
}

interface RouteStep {
  type: "ride" | "transfer" | "walk";
  from_station_id: string;
  to_station_id: string;
  line_id?: string;              // ride 時有
  duration_sec: number;
  num_stops?: number;            // ride 時有
  platform_hint?: string;        // 月台提示
}
```

### 3.6 景點 (Place)
```typescript
interface Place {
  id: string;
  name_zh_TW: string;
  original_name: string;
  coordinates: { lat: number; lng: number };
  nearest_stations: Array<{
    station_id: string;
    walk_minutes: number;
  }>;
  cached_at: string;             // 快取時間，30 天過期
}
```

---

## 4. 資料來源與整合策略

### 4.1 東京 (Tokyo) — 混合策略

| 資料 | 來源 | 取得方式 | 儲存 |
|---|---|---|---|
| 站點基本資料 | ekidata.jp | 下載 CSV → 轉 JSON | 靜態 JSON (build-time) |
| 路線圖關係 | ekidata.jp + Tokyo Metro 官網 | 手動整理 | 靜態 JSON |
| 即時路線查詢 | **Google Maps Directions API** | 呼叫 API（transit mode） | Vercel KV 快取 1h |
| 多語站名 | ekidata.jp (日英) + 手動補繁中 | 資料擴充腳本 | 靜態 JSON |
| 首末班車 | ODPT API (`odpt:StationTimetable`) | 每月定期抓取 | 靜態 JSON |
| 票價 | Tokyo Metro 官網公開資料 | 手動維護 | 靜態 JSON |

**為什麼東京用 Google Maps 做路由**：GMaps 的日本 transit 資料品質高、免費額度夠個人使用、省去自建演算法的工作量。

### 4.2 上海 (Shanghai) — 完全自建

| 資料 | 來源 | 取得方式 | 儲存 |
|---|---|---|---|
| 站點資料 | Wikipedia + 上海地鐵官網 | 手動整理 + 爬蟲驗證 | 靜態 JSON |
| 路線關係 | 上海地鐵官網運營圖 | 手動建模 | 靜態 JSON |
| 即時路線查詢 | **自建 Dijkstra 演算法** | Runtime 計算 | — |
| 多語站名 | Wikipedia + 手動補繁中 | 資料擴充腳本 | 靜態 JSON |
| 首末班車 | 上海地鐵官網 | 手動維護 | 靜態 JSON |
| 票價 | 上海軌道交通里程計價規則 | 規則引擎 | 靜態 JSON |

**上海票價規則**（MVP 實作）：
- 起步價 3 元（6 公里內）
- 每 10 公里 +1 元，最高約 15 元
- 用靜態「兩站距離表」查詢，不需即時計算

### 4.3 景點 (Places) — Google Places

- **API**：Google Places API (Text Search + Find Place)
- **快取策略**：Vercel KV，key 為 normalized 關鍵字，TTL 30 天
- **流量控管**：前端 debounce 500ms，後端每 IP 每分鐘最多 10 次

---

## 5. 上海路由演算法設計

### 5.1 演算法選擇
**Dijkstra on time-expanded transit graph** — 理由：
- 站點數量少（< 500），不需要 A* 的啟發式加速
- 支援多目標（最快/轉乘少/便宜）只需改變 edge weight
- 實作單純，易於除錯

### 5.2 圖形建模

每個「站-線」組合視為一個節點（避免在同站不同線間免費移動）：

```
節點: (station_id, line_id)
邊:
  - 同線相鄰站: weight = 行駛時間秒數
  - 同站不同線: weight = 轉乘步行時間秒數 + 轉乘懲罰 (600s)
```

**轉乘懲罰** 600 秒 = 10 分鐘：鼓勵少轉乘。實際時間計算時需減去這個懲罰值。

### 5.3 三種目標的 weight 定義

```typescript
function getEdgeWeight(edge: Edge, mode: RouteMode): number {
  switch (mode) {
    case "fastest":
      return edge.duration_sec
        + (edge.is_transfer ? edge.walk_duration_sec : 0);
    case "fewest_transfers":
      return edge.is_transfer ? 100000 : edge.duration_sec;
    case "cheapest":
      return edge.fare_increment * 1000 + edge.duration_sec;
  }
}
```

### 5.4 虛擬碼

```typescript
function findRoute(
  from: string,
  to: string,
  mode: RouteMode,
  departAt: Date,
): RouteSuggestion | null {
  const graph = buildGraph(mode);
  const distances = new Map<NodeId, number>();
  const prev = new Map<NodeId, NodeId>();
  const pq = new PriorityQueue<[NodeId, number]>();

  // 起點可以在該站的任一線上
  const startNodes = getLines(from).map(l => ({ station: from, line: l }));
  startNodes.forEach(n => {
    distances.set(nodeKey(n), 0);
    pq.push([nodeKey(n), 0]);
  });

  while (!pq.isEmpty()) {
    const [current, dist] = pq.pop();
    if (stationOf(current) === to) {
      return reconstructPath(prev, current, departAt);
    }
    for (const neighbor of graph.neighbors(current)) {
      const alt = dist + graph.weight(current, neighbor, mode);
      if (alt < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, alt);
        prev.set(neighbor, current);
        pq.push([neighbor, alt]);
      }
    }
  }
  return null; // 無可達路徑
}
```

### 5.5 效能考量
- 圖形預先建置一次，記憶體常駐（< 1MB）
- 500 節點的 Dijkstra 單次查詢 < 10ms
- 同時計算三種模式 < 50ms，遠低於 1.5s 目標

---

## 6. API 設計 (Next.js API Routes)

### 6.1 `POST /api/route/search`

**Request**
```json
{
  "city": "tokyo",
  "from": { "type": "station", "id": "tokyo-shinjuku" },
  "to": { "type": "place", "query": "東京迪士尼" },
  "depart_at": "2026-04-20T18:30:00+09:00"
}
```

**Response**
```json
{
  "suggestions": [
    { "type": "fastest", "total_duration_sec": 2400, ... },
    { "type": "fewest_transfers", ... },
    { "type": "cheapest", ... }
  ],
  "metadata": {
    "from_station": { "id": "...", "names": {...} },
    "to_station": { "id": "...", "names": {...} },
    "last_train_info": { ... }
  }
}
```

### 6.2 `GET /api/stations/search`

```
GET /api/stations/search?city=tokyo&q=新宿&limit=10
```

**Response**
```json
{
  "results": [
    {
      "id": "tokyo-shinjuku",
      "names": { "zh_TW": "新宿", "ja": "新宿", "en": "Shinjuku" },
      "lines": ["jy", "marunouchi", ...]
    }
  ]
}
```

### 6.3 `GET /api/places/search`

```
GET /api/places/search?city=tokyo&q=東京迪士尼
```

走 Google Places API，回傳結果含 `nearest_stations`。

### 6.4 錯誤格式（全域統一）

```json
{
  "error": {
    "code": "ROUTE_NOT_FOUND",
    "message": "無法從新宿到指定位置。",
    "user_message": "找不到合適的路線，請試試鄰近車站。"
  }
}
```

錯誤碼列表：
- `CITY_NOT_SUPPORTED`
- `STATION_NOT_FOUND`
- `ROUTE_NOT_FOUND`
- `RATE_LIMITED`
- `EXTERNAL_API_ERROR`
- `INVALID_INPUT`

---

## 7. Provider 抽象介面

```typescript
interface CityProvider {
  readonly cityId: "tokyo" | "shanghai";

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

class TokyoProvider implements CityProvider { /* 混合 GMaps + 靜態 */ }
class ShanghaiProvider implements CityProvider { /* 自建 Dijkstra */ }
```

這個介面是未來擴展到大阪、北京時的**關鍵**。新城市只需實作此介面。

---

## 8. 前端元件架構

```
app/
├── layout.tsx                   # 全域 layout
├── page.tsx                     # 首頁（城市選擇 + 搜尋）
├── [city]/
│   ├── page.tsx                 # 城市首頁（輸入起訖點）
│   ├── route/
│   │   └── [slug]/page.tsx      # 路線結果（SEO 友善）
│   ├── station/
│   │   └── [id]/page.tsx        # 站點詳情
│   └── map/page.tsx             # 路線圖瀏覽
├── favorites/page.tsx           # 收藏清單 (localStorage)
└── api/
    ├── route/search/route.ts
    ├── stations/search/route.ts
    └── places/search/route.ts

components/
├── ui/                          # shadcn/ui 元件
├── search/
│   ├── StationSearchInput.tsx
│   ├── CityPicker.tsx
│   └── RouteSearchForm.tsx
├── route/
│   ├── RouteSuggestionCard.tsx
│   ├── RouteStepList.tsx
│   ├── LastTrainWarning.tsx
│   └── FareBreakdown.tsx
├── station/
│   ├── StationCard.tsx          # 多語站名卡 (可 QR 分享)
│   └── StationExitList.tsx
└── common/
    ├── LineColorBadge.tsx       # 線路色塊標籤
    └── LanguageSwitcher.tsx
```

### 關鍵元件行為
- **StationSearchInput**：Combobox 形式，輸入中同時匹配「繁中、原文、英文」；debounce 300ms
- **RouteSuggestionCard**：可展開/收合，展開後顯示 RouteStepList
- **StationCard**：彈窗形式 (Dialog)，顯示四語對照 + QR Code，旅客可直接拿給當地人看

---

## 9. 狀態管理與快取

### 9.1 客戶端狀態
- **SWR** 管理 API 呼叫快取
- **React Context** 管理：當前城市、語言偏好、收藏清單
- **localStorage** 持久化：收藏清單、最近查詢

### 9.2 伺服器快取 (Vercel KV)

| Key 格式 | TTL | 內容 |
|---|---|---|
| `station:{city}:{query}` | 24h | 站名搜尋結果 |
| `route:{city}:{from}:{to}:{hourBucket}` | 1h | 路線查詢（用小時為 bucket） |
| `place:{query}` | 30d | Google Places 結果 |
| `last-train:{station}:{line}` | 7d | 末班車時刻 |

**為什麼 route 用 hourBucket**：同一段路線在不同時段結果不同（末班車警示會變），但 1 小時內變化不大，降低 API 呼叫次數。

---

## 10. 資料管理流程

### 10.1 靜態資料位置
```
data/
├── tokyo/
│   ├── stations.json
│   ├── lines.json
│   ├── transfers.json
│   ├── fares.json
│   └── timetables.json
├── shanghai/
│   ├── stations.json
│   ├── lines.json
│   ├── edges.json              # 路段表
│   ├── transfers.json
│   └── fare-rules.json
└── places/
    └── curated.json             # 精選景點快取
```

### 10.2 資料更新腳本
```
scripts/
├── fetch-tokyo-ekidata.ts       # 從 ekidata.jp 下載並轉換
├── fetch-odpt-timetables.ts     # 抓 ODPT 時刻表
├── validate-shanghai-graph.ts   # 驗證上海路網連通性
└── generate-multilingual.ts     # 補齊繁中站名（規則轉換）
```

### 10.3 繁中站名策略
- **日文站名 → 繁中**：日文漢字站名保留漢字（新宿 → 新宿），假名站名用查找表（ゆりかもめ → 百合海鷗號）
- **簡中站名 → 繁中**：OpenCC 轉換 + 人工校對

---

## 11. 部署與環境

### 11.1 環境變數
```
# .env.example
GOOGLE_MAPS_API_KEY=             # 東京路由 + Places
ODPT_API_KEY=                    # 東京末班車資料
KV_REST_API_URL=                 # Vercel KV
KV_REST_API_TOKEN=
NEXT_PUBLIC_APP_URL=
```

### 11.2 部署流程
1. Push 到 GitHub main 分支
2. Vercel 自動偵測並部署
3. 自動配發 HTTPS + CDN

### 11.3 環境分層
- **preview**：每個 PR 自動產生預覽環境
- **production**：main 分支，domain 自訂

### 11.4 CI/CD (GitHub Actions)
```yaml
on: [push, pull_request]
jobs:
  quality:
    steps:
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test
      - run: pnpm build
  data-validation:
    steps:
      - run: pnpm validate:data    # 檢查靜態資料完整性
```

---

## 12. 目錄結構（最終）

```
transit-pal/                     # GitHub repo 名稱
├── app/                         # Next.js App Router
├── components/                  # React 元件
├── lib/
│   ├── providers/
│   │   ├── tokyo.ts
│   │   ├── shanghai.ts
│   │   └── places.ts
│   ├── routing/
│   │   ├── dijkstra.ts
│   │   ├── graph-builder.ts
│   │   └── types.ts
│   ├── cache/
│   │   └── kv-client.ts
│   └── i18n/
│       └── station-names.ts
├── data/                        # 靜態資料（見 §10.1）
├── scripts/                     # 資料管理腳本
├── public/                      # 靜態資源（地鐵圖 SVG 等）
├── tests/
│   ├── unit/
│   └── e2e/
├── .env.example
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── PRD.md
├── SDD.md
└── README.md
```

---

## 13. 測試策略

| 層級 | 工具 | 覆蓋目標 |
|---|---|---|
| 單元測試 | Vitest | 路由演算法、票價計算、資料驗證 |
| 元件測試 | Vitest + Testing Library | UI 元件行為 |
| E2E 測試 | Playwright | 主要使用流程（查詢→結果→詳情） |
| 資料驗證 | 客製 script | 路網連通性、站名完整性 |

### 關鍵測試案例
- 上海：人民廣場 → 浦東機場（跨多條線）
- 東京：新宿 → 東京迪士尼（走 JR 京葉線）
- 景點：「淺草寺」能正確對應到淺草站
- 末班車：模擬凌晨查詢應出現警示
- 邊界：起訖站相同應擋掉
- 邊界：不可達路徑應回傳友善錯誤

---

## 14. 安全性與隱私

- **API Key 保護**：所有對外 API 僅從 server-side 呼叫，不暴露到瀏覽器
- **CORS**：API Routes 限制同源
- **Rate Limiting**：使用 Vercel 內建 Edge Middleware 限制每 IP 請求頻率
- **無個資蒐集**：不使用 cookie 追蹤，不儲存使用者查詢歷史到伺服器
- **CSP Header**：限制可載入的外部資源

---

## 15. 開發里程碑

| 階段 | 週數 | 產出 |
|---|---|---|
| M1 — 專案骨架 | W1 | Next.js + Tailwind + shadcn/ui + CI |
| M2 — 東京資料層 | W2-3 | Tokyo Provider + ekidata 整合 + GMaps 串接 |
| M3 — 上海資料層 | W4-6 | 上海靜態資料整理 + Dijkstra 實作 |
| M4 — 核心 UI | W7-9 | 首頁 + 搜尋 + 路線結果頁 |
| M5 — P0 功能完整 | W10-11 | 多語、票價、末班車警示 |
| M6 — 測試與優化 | W12 | E2E 測試、效能優化、a11y 檢查 |
| M7 — MVP 上線 | W13 | 部署 Vercel production、監控 |

---

## 16. 未來擴展考量

- **新增城市**：僅需實作 `CityProvider` 介面 + 準備靜態資料
- **多語介面**：資料結構已預留，只需加 i18n 路由與翻譯檔
- **PWA**：加入 manifest.json + service worker 快取靜態 JSON
- **原生 App**：可用 Capacitor 包裝現有 Web，或用 React Native 共用邏輯層
- **即時資料**：引入 WebSocket 接 ODPT 即時延誤通知

---

## 附錄 A — 關鍵技術決策記錄 (ADR)

| # | 決策 | 替代方案 | 理由 |
|---|---|---|---|
| ADR-1 | 東京用 Google Maps，上海自建 | 兩邊都自建 | GMaps 日本品質高、省工；中國無法用 GMaps |
| ADR-2 | Dijkstra 而非 A* | A*, 時間展開圖 | 站點少、實作簡單、三目標切換容易 |
| ADR-3 | Vercel KV 快取 | Redis, 無快取 | 免費、與 Vercel 無縫整合 |
| ADR-4 | 靜態 JSON 存資料 | 資料庫 | 低頻變動、build-time 打包、零運行成本 |
| ADR-5 | 不做使用者登入 | Firebase Auth | 旅遊工具重輕便、localStorage 足夠 |
| ADR-6 | Leaflet 而非 GMaps JS | GMaps JavaScript API | 免費不限額度、顯示路線圖已夠 |

---

## 附錄 B — 開放資料源參考連結

> 注意：以下連結為 SDD 撰寫時參考，實作時請再行確認可用性與服務條款。

- ODPT 公共交通オープンデータ協議会（東京開放資料）
- ekidata.jp（日本車站靜態資料）
- Google Maps Platform Directions / Places API
- Wikipedia 中文版「上海地鐵線路列表」
- 上海地鐵官方網站（營運時刻、票價規則）
- OpenStreetMap（地圖底圖）
