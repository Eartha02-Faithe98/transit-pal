import type { RouteSuggestion, RouteMode } from "@/lib/providers/types";
import type { TransitGraph } from "./types";

/**
 * 上海路由核心演算法（SDD §5）
 * Dijkstra on time-expanded transit graph.
 *
 * TODO(M3): 實作
 * - Priority queue (min-heap)
 * - 節點 key = "{station_id}::{line_id}"
 * - 起點可從該站的任一線上出發
 * - 三種 mode: fastest / fewest_transfers / cheapest
 */
export function findRoute(
  _graph: TransitGraph,
  _from: string,
  _to: string,
  _mode: RouteMode,
  _departAt: Date,
): RouteSuggestion | null {
  throw new Error("Not implemented (M3)");
}
