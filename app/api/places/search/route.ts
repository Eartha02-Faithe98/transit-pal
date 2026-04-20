import { NextResponse } from "next/server";

/**
 * GET /api/places/search — 景點搜尋（SDD §6.3）
 *
 * TODO(M2): 實作
 * - Google Places API 代理
 * - 回傳含 nearest_stations
 * - 30 天 KV 快取
 */
export async function GET() {
  return NextResponse.json(
    {
      error: {
        code: "NOT_IMPLEMENTED",
        message: "Places search is not implemented yet.",
        user_message: "景點搜尋功能尚未開放。",
      },
    },
    { status: 501 },
  );
}
