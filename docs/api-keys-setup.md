# TransitPal — API Key 取得與設定指南

> 最後更新：2026-04-20
> 對應環境變數定義：[`.env.example`](../.env.example)
> 對應設計文件：[SDD §4 — 資料來源與整合策略](../SDD.md) / [SDD §11.1 — 環境變數](../SDD.md) / [SDD §14 — 安全性與隱私](../SDD.md)

本文件說明 TransitPal 所需兩把對外 API key 的完整取得流程，以及安全保管與成本控管的做法。

---

## TL;DR — 先做這些

| 事項                                    | 時間成本 | 金錢成本             | 阻塞           |
| --------------------------------------- | -------- | -------------------- | -------------- |
| 申請 Google Maps API Key                | ~30 分鐘 | $0（需綁卡，有免費額度） | 立即可用       |
| 申請 ODPT API Key                       | ~15 分鐘 | $0                   | **人工審核 2–14 天** |
| → 故 **ODPT 要先申請**，Google 之後也行 |          |                      |                |

### 快速檢查清單

- [ ] 在 Google Cloud 建立 `transit-pal` 專案
- [ ] 啟用結算帳戶（綁信用卡）
- [ ] 啟用 Directions API + Places API (New)
- [ ] 建立並限制 API key
- [ ] 設定預算警示（建議 TWD $100）
- [ ] 設定每日 Quota（建議 1,000/day）
- [ ] 把 key 寫入本地 `.env.local`
- [ ] 到 https://developer.odpt.org/ 註冊帳號
- [ ] 完成 email 驗證
- [ ] **等管理員審核通過**（看到「Page not found」屬正常）
- [ ] 審核通過後登入 Dashboard 申請 API Token
- [ ] 把 Token 寫入本地 `.env.local`

---

## 1. Google Maps API Key

### 成本聲明

Google Cloud 要求**綁定信用卡**才能啟用 API，但有每月 **US$200 免費額度**（約 TWD $6,400），足夠個人 MVP 開發長期使用。只要依下面步驟設好預算警示與每日 quota，不會跑出錢。

**預估用量**：
- Directions API：US$5 / 1,000 requests → 免費可用 40,000 次/月
- Places API (New) Text Search：US$32 / 1,000 requests → 免費可用 6,250 次/月
- 搭配我們的快取策略（SDD §9.2），實際用量遠低於免費額度

### 1.1 建立 Google Cloud 專案

1. 用 Google 帳號登入 → https://console.cloud.google.com/
2. 同意服務條款、國家選「台灣」
3. 右上角「建立專案」
   - 名稱：`transit-pal`
   - 組織：**不選**（個人專案）
4. 頂部專案選擇器切到 `transit-pal`

### 1.2 啟用結算帳戶

1. 左側選單 → **帳單 (Billing)** → 建立結算帳戶
2. 國家選「台灣」、幣別 `TWD`、個人帳戶
3. 填地址 + 信用卡（Google 會預扣 TWD $1 驗證，幾天內退回）
4. 建立完成後 → **連結結算帳戶到 `transit-pal` 專案**

### 1.3 啟用兩個 API

左側選單 → **API 和服務 → 程式庫**：

1. 搜尋 `Directions API` → **啟用**
2. 搜尋 `Places API (New)` → **啟用**

> ⚠️ Places 有新舊兩版，**務必選「Places API (New)」**。舊版 `Places API` 即將停用。

### 1.4 建立 API Key

1. 左側選單 → **API 和服務 → 憑證 (Credentials)**
2. 上方「+ 建立憑證」→ 「API 金鑰」
3. 取得金鑰字串（格式 `AIzaSy...`）→ **立刻複製**
4. 貼到本地 `.env.local`：

```bash
GOOGLE_MAPS_API_KEY=AIzaSy...
```

5. 點「編輯 API 金鑰」加限制（下一步）

### 1.5 限制 API Key（重要：防濫用）

TransitPal 採 BFF 模式，API key 只在伺服器端使用（SDD §14）。

**應用程式限制**：
- 選 **IP 位址**（不是 HTTP 參照網址 — 那是給瀏覽器用的）
- **本地開發階段留空**（家用 IP 會變動）
- **部署到 Vercel 後**：此欄位填入 Vercel 的出站 IP 範圍。可用 Vercel Dashboard → Project Settings → Functions → 查看 region 對應 IP，或採更寬鬆的「不限制」但依賴 API 限制 + Quota 防護

**API 限制**：
- 選「限制金鑰」→ **只勾**：
  - ✅ Directions API
  - ✅ Places API (New)
- 儲存

### 1.6 設定預算警示

1. 左側選單 → **帳單 → 預算與快訊** → 建立預算
2. 預算金額：**TWD $100**（遠低於免費額度 US$200 ≈ TWD $6,400，作為早期警戒線）
3. 觸發 50% / 90% / 100% 時寄 email

### 1.7 設定每日 Quota（雙重保險）

就算 key 外洩也不會被打爆錢包。

1. 左側選單 → **API 和服務 → 配額與系統限制**
2. 篩選 `Directions API`：找 "Requests per day" → 編輯 → **1,000/day**
3. 篩選 `Places API (New)`：同樣處理 → **1,000/day**

---

## 2. ODPT API Key

### 重要：3 階段審核流程

ODPT 不是「註冊完就能用」的平台。完整流程：

```
1. 填寫註冊表單         ──→ 送出
       ↓
2. 點 email 驗證連結    ──→ 看到「You have signed up successfully」
       ↓
3. ★ 管理員人工審核 ★  ──→ 等 email 通知（通常 1–7 天，最長 14 天）
       ↓              期間登入後看到「Page not found」屬正常
4. 核准通知信到達       ──→ 此時才能進 Dashboard
       ↓
5. 在 Dashboard 申請 API 使用權 ──→ 填使用目的
       ↓
6. 取得 Consumer Key / Access Token
```

### 2.1 註冊開發者帳號

1. 進 https://developer.odpt.org/（右上角可切換英文介面）
2. 點「**Sign up / 新規登録**」
3. 填寫：
   - Email（建議用 Gmail 等國際通用的）
   - 密碼
   - 姓名（**用英文拼音填**）
   - 所屬組織：填「Individual」或「個人」
4. 送出 → 收到驗證 email → 點連結

### 2.2 驗證後會看到的畫面

```
You have signed up successfully.
Your account has not been approved by your administrator yet.
```

**這是預期訊息**。此時你的帳號存在但未獲管理員核可，無法進 Dashboard。

如果你試圖連到 Dashboard 或申請頁面會看到：

```
Page not found.
Return to the home page.
```

**這也是預期行為**。ODPT 採用「權限不足時返回 404 而非 403」的作法（security through obscurity）。**不是連結壞掉，是權限還沒開**。

### 2.3 等待管理員核可

**什麼都不用做，等信**。

- 信件主旨可能是日文（`アカウント承認`、`有効化`）或英文（`Account approved`、`Activated`）
- **務必檢查垃圾信匣**（`@odpt.org` 域名有時被標為垃圾）
- 通常 1–7 個工作日

### 2.4 核可後：登入 Dashboard 申請 API

收到核可信後：

1. 登入 → 上方選單「**Dashboard / ダッシュボード**」（此時不再 404）
2. 找「**Apply for API Use / 利用申請**」或「**アクセストークン発行申請**」
3. 填申請表（參考值）：

| 欄位                   | 建議填法                                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 利用目的 (Purpose)     | 「Personal web app providing Tokyo metro last-train info for Taiwanese travelers (TransitPal, non-commercial MVP)」  |
| 使用する API           | 勾選：`odpt:StationTimetable`, `odpt:Station`, `odpt:Railway`（可以多勾，之後實際用多少是另一回事）                  |
| 想定トラフィック量     | 「個人開發，每日不超過 1,000 requests」                                                                              |
| 公開範圍               | 「Non-commercial public web service / 非商用・公開 Web サービス」                                                    |
| 利用規約同意           | ✅ 勾選                                                                                                               |

4. 送出 → 進入審查中
5. **審核通過後**會收到 email 附上 Consumer Key（= Access Token）

### 2.5 Access Token 到手

貼到本地 `.env.local`：

```bash
ODPT_API_KEY=你的_consumer_key
```

ODPT API 呼叫方式是把 token 放在 URL query：

```
https://api.odpt.org/api/v4/odpt:StationTimetable
  ?acl:consumerKey=YOUR_TOKEN
  &odpt:station=odpt.Station:TokyoMetro.Marunouchi.Shinjuku
```

### 2.6 ODPT 的義務：資料來源標示

ODPT 要求**必須在使用資料的地方標示來源**，否則會被停權。TransitPal 實作時會在：

- `README.md` 的「資料來源」區塊
- 路線結果頁的 footer
- `<meta>` 標籤

標示文案：

```
資料來源：公共交通オープンデータ協議会
Source: Public Transportation Open Data Center (ODPT)
```

---

## 3. 審核卡住時的處理

### 3.1 註冊 7 天仍未收到核可信

寫信給 ODPT 客服。以下是日英雙語模板：

**收件人**：`info@odpt.org` 或官網底部的 Contact 連結

```
Subject: Inquiry about account approval status

Hello,

I signed up on [日期，例：2026-04-20] but my account has not been
approved yet. Could you please check the status?

Registered email: your-email@example.com
Full name: [你的英文姓名]
Purpose: Personal web app (TransitPal) showing Tokyo metro
  last-train info for Taiwanese travelers.

Thank you.

---

こんにちは。
[日期] に新規登録したのですが、まだアカウントが承認されておりません。
ご確認いただけますでしょうか。

登録メール: your-email@example.com
氏名: [英文姓名]
利用目的: 台湾人旅行者向けの東京地下鉄終電情報 Web アプリ（個人開発、TransitPal）

よろしくお願いいたします。
```

### 3.2 14 天後仍無回應：Plan B

降級方案：**改為靜態時刻表**。

- `data/tokyo/timetables.json` 改由 Tokyo Metro 與都營地下鐵官方 PDF 時刻表手動整理
- 只覆蓋 MVP 15 條線 ~200 站的首末班車時刻
- 缺點：需人工維護、無法即時更新
- 優點：零 API 依賴、可 build-time 打包

此方案不影響 FR-4「末班車警示」的使用者體驗，只影響資料更新頻率。

---

## 4. API Key 安全保管

### 4.1 絕對禁忌

| 禁止行為                                      | 後果                                    |
| --------------------------------------------- | --------------------------------------- |
| 把 key commit 到 git                          | 公開 repo → 幾分鐘內被掃到被盜用         |
| 把 key 貼進 ChatGPT / Claude 對話來 debug     | key 進入第三方訓練資料 / 日誌            |
| 把 `.env.local` 檔傳給任何人                  | 等同送對方你的帳單                       |
| 在截圖裡露出 key                              | 即使馬賽克一角，其他字元可能足以被爆破   |

### 4.2 若 key 不慎外洩

**立刻旋轉（rotate）key，不要嘗試救回來**：

**Google Maps**：
1. Google Cloud Console → 憑證 → 刪除舊 key → 建立新 key（重複步驟 1.5 限制流程）
2. 更新 `.env.local` 與 Vercel 環境變數
3. 檢查帳單頁面是否有異常使用量

**ODPT**：
1. 登入 Dashboard → 找到「Regenerate Token / トークン再発行」
2. 更新 `.env.local` 與 Vercel 環境變數

### 4.3 GitHub 公開 repo 的額外保護

TransitPal repo 是公開的。GitHub 內建 **Secret Scanning** 會掃描常見 key 格式：

- Google API key 格式 `AIzaSy...` 幾分鐘內會被 GitGuardian / GitHub 掃到
- 掃到會寄 email 給你 + 自動通知 Google 停用該 key
- 收到警告請**立刻 rotate**，不要試圖 force-push 刪除歷史（歷史已被第三方下載）

### 4.4 部署到 Vercel 的 key 管理

**不要**手動把 `.env.local` 複製到伺服器。正確流程：

1. Vercel Dashboard → 你的專案 → **Settings → Environment Variables**
2. 分別填入 4 個變數：
   - `GOOGLE_MAPS_API_KEY`（Production + Preview）
   - `ODPT_API_KEY`（Production + Preview）
   - `KV_REST_API_URL`（Vercel KV 建立後自動填，或手動填）
   - `KV_REST_API_TOKEN`（同上）
3. `NEXT_PUBLIC_APP_URL` 填 production domain
4. **重新部署**一次讓變數生效

---

## 5. 環境變數檢查清單

完成本指南所有步驟後，你的 `.env.local` 應該長這樣（**此檔不會進版控**）：

```bash
# .env.local
GOOGLE_MAPS_API_KEY=AIzaSy...          # ← Google Cloud 建立後立刻貼
ODPT_API_KEY=odpt_...                  # ← ODPT 核准後才會有
KV_REST_API_URL=https://...            # ← M2b 時在 Vercel 建 KV store 後取得
KV_REST_API_TOKEN=AZ...                # ← 同上
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

沒有的 key 就留空字串 `=`，不要寫 `TODO` 之類的佔位字串（會被當成有效 key 但 API 呼叫失敗）。

---

## 6. 參考連結

- Google Cloud Console: https://console.cloud.google.com/
- Google Maps Platform 文件: https://developers.google.com/maps/documentation
- ODPT 開發者網站: https://developer.odpt.org/
- ODPT API 文件（中央伺服器）: https://api.odpt.org/
- Vercel Environment Variables: https://vercel.com/docs/environment-variables
- Vercel KV 文件: https://vercel.com/docs/storage/vercel-kv
