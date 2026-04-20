# TransitPal — 中日地鐵旅遊助手

> **用繁體中文看懂東京與上海的地鐵。**
> 為台灣旅客設計的地鐵路線查詢 Web 工具。MVP 範圍：東京、上海兩城。

詳細規格見 [PRD.md](./PRD.md)，技術設計見 [SDD.md](./SDD.md)。

---

## 為什麼做這個

台灣旅客使用 Google Maps 在東京 / 上海查地鐵時，常遇到：

- 日文 / 簡中站名看不懂
- 只給一條「最快」路線，不知道還有沒有「轉乘少」或「便宜」的選擇
- 不清楚票價，不知該買哪種一日券 / IC 卡
- 錯過末班車才知道沒班車
- 中國大陸 Google Maps 資料殘缺

TransitPal 針對這些痛點深度優化，**不追求包山包海，只做旅客情境做得好**。

## 技術棧

| 層級          | 技術                                     |
| ------------- | ---------------------------------------- |
| Framework     | Next.js 14 (App Router) + TypeScript     |
| UI            | Tailwind CSS + shadcn/ui + lucide-react  |
| 字體          | Noto Sans TC（繁中）+ Inter（英數）      |
| 東京路由      | Google Maps Directions API + ODPT        |
| 上海路由      | 自建 Dijkstra 演算法                     |
| 景點搜尋      | Google Places API                        |
| 快取          | Vercel KV                                |
| 部署          | Vercel (Hobby)                           |

細節與資料流見 [SDD.md §1–§7](./SDD.md)。

## 專案狀態

目前處於 **M1 — 專案骨架** 階段。完成 Next.js + Tailwind + shadcn/ui 設定與目錄結構，尚未實作功能。

里程碑規劃見 [SDD.md §15](./SDD.md)：
M1 骨架 → M2 東京資料層 → M3 上海資料層 → M4 核心 UI → M5 P0 功能 → M6 測試優化 → M7 上線

## 快速開始

**前置條件**：Node.js 18.17+、pnpm 9+。若沒裝 pnpm，可在裝有 Node 的環境執行：

```bash
corepack enable pnpm
```

**安裝 & 啟動**：

```bash
pnpm install
cp .env.example .env.local   # 填入 API key（開發本地畫面可先略過）
pnpm dev
```

應用程式會在 [http://localhost:3000](http://localhost:3000) 啟動。

### 常用指令

```bash
pnpm dev           # 開發模式
pnpm build         # 生產建置
pnpm start         # 啟動生產伺服器
pnpm lint          # ESLint
pnpm typecheck     # TypeScript 嚴格型別檢查（tsc --noEmit）
pnpm format        # Prettier 格式化
pnpm format:check  # Prettier 檢查
```

## 目錄結構

依 [SDD.md §12](./SDD.md) 規劃。摘要：

```
app/              # Next.js App Router（頁面 + API Routes）
components/       # React 元件（ui / search / route / station / common）
lib/
  providers/      # 城市 Provider（tokyo, shanghai, places）
  routing/        # 上海 Dijkstra 路由引擎
  cache/          # Vercel KV 客戶端
  i18n/           # 多語站名處理
data/             # 靜態資料（stations / lines / edges / fares ...）
design-system/    # UI/UX 設計系統
scripts/          # 資料管理腳本
tests/            # 單元 / E2E 測試
public/           # 靜態資源
```

## 設計系統

UI/UX 規範見 [design-system/MASTER.md](./design-system/MASTER.md)，包含：

- 色彩系統（light + dark，shadcn/ui CSS 變數格式）
- 字體配對（Noto Sans TC + Inter）
- 末班車警示色彩處理（避免與地鐵線路代表色衝突）
- 間距節奏、元件互動狀態、無障礙需求

## 環境變數

複製 [.env.example](./.env.example) 為 `.env.local`。所有 API key 僅在伺服器端使用（BFF 模式），不會洩漏到瀏覽器。

| 變數                  | 用途                                 |
| --------------------- | ------------------------------------ |
| `GOOGLE_MAPS_API_KEY` | 東京 Directions API + Google Places  |
| `ODPT_API_KEY`        | 東京 ODPT 首末班車資料               |
| `KV_REST_API_URL`     | Vercel KV endpoint                   |
| `KV_REST_API_TOKEN`   | Vercel KV token                      |
| `NEXT_PUBLIC_APP_URL` | 公開基底 URL（SEO / QR Code 分享）   |

**完整的 API key 取得步驟、安全保管、審核卡住的處理方式**請見 [docs/api-keys-setup.md](./docs/api-keys-setup.md)。

## 貢獻與開發規範

- 使用 **Conventional Commits**（`feat:` / `fix:` / `chore:` / `docs:` ...）
- PR / commit 前請跑過 `pnpm lint && pnpm typecheck && pnpm build`
- 不跳過 git hooks，不使用 `git push --force`

## License

個人作品，暫未授權。
