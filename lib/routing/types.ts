import type { RouteMode } from "@/lib/providers/types";

export interface Edge {
  from_station: string;
  to_station: string;
  line_id: string;
  duration_sec: number;
  fare_increment: number;
  is_transfer: boolean;
  walk_duration_sec?: number;
}

export interface GraphNode {
  station_id: string;
  line_id: string;
}

export type NodeKey = string;

export function nodeKey(node: GraphNode): NodeKey {
  return `${node.station_id}::${node.line_id}`;
}

export function parseNodeKey(key: NodeKey): GraphNode {
  const [station_id, line_id] = key.split("::");
  return { station_id: station_id ?? "", line_id: line_id ?? "" };
}

export interface TransitGraph {
  neighbors(node: NodeKey): NodeKey[];
  weight(from: NodeKey, to: NodeKey, mode: RouteMode): number;
  linesAtStation(stationId: string): string[];
}
