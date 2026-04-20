import { NextResponse } from "next/server";

/**
 * GET /api/stations/search — 站名自動完成（SDD §6.2）
 *
 * TODO(M2/M3): 實作
 * - Query params: city, q, limit
 * - Match across zh_TW / original / en
 * - Cache via Vercel KV
 */
export async function GET() {
  return NextResponse.json(
    {
      error: {
        code: "NOT_IMPLEMENTED",
        message: "Station search is not implemented yet.",
        user_message: "站名查詢功能尚未開放。",
      },
    },
    { status: 501 },
  );
}
