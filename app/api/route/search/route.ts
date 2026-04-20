import { NextResponse } from "next/server";

/**
 * POST /api/route/search — 路線查詢（SDD §6.1）
 *
 * TODO(M2/M3): 實作
 * - Validate body with zod
 * - Route to TokyoProvider (GMaps) or ShanghaiProvider (Dijkstra)
 * - Cache via Vercel KV
 */
export async function POST() {
  return NextResponse.json(
    {
      error: {
        code: "NOT_IMPLEMENTED",
        message: "Route search is not implemented yet.",
        user_message: "路線查詢功能尚未開放，將於後續版本上線。",
      },
    },
    { status: 501 },
  );
}
