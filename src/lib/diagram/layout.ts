// Auto-layout for diagram specs.
// Strategy: tier-based layered layout (left-to-right) with cross-tier
// horizontal spreading. Tier is computed by longest path from any source.
// Falls back gracefully for cycles (assigns tier 0).

import type { DiagramNode, DiagramEdge, DiagramGroup, DiagramSpec } from "./types";

interface LayoutOptions {
  width: number;
  height: number;
  padding?: number;
  tierGap?: number;
  nodeGap?: number;
  direction?: "LR" | "TB"; // LR = left-to-right, TB = top-to-bottom
}

/**
 * Assigns a tier (integer) to each node based on longest path from any source node.
 * Source nodes (no incoming edges) get tier 0.
 * Cycles are tolerated — back-edges are ignored for tiering.
 */
function assignTiers(nodes: DiagramNode[], edges: DiagramEdge[]): Map<string, number> {
  const incoming = new Map<string, string[]>();
  const outgoing = new Map<string, string[]>();
  for (const n of nodes) {
    incoming.set(n.id, []);
    outgoing.set(n.id, []);
  }
  for (const e of edges) {
    if (!incoming.has(e.target) || !outgoing.has(e.source)) continue;
    incoming.get(e.target)!.push(e.source);
    outgoing.get(e.source)!.push(e.target);
  }

  const tiers = new Map<string, number>();
  // Initialize: nodes with no incoming = 0
  const queue: string[] = [];
  for (const n of nodes) {
    if (incoming.get(n.id)!.length === 0) {
      tiers.set(n.id, 0);
      queue.push(n.id);
    }
  }
  // If everything is in a cycle, just pick one as 0
  if (queue.length === 0 && nodes.length > 0) {
    tiers.set(nodes[0].id, 0);
    queue.push(nodes[0].id);
  }

  // BFS by longest path
  let safety = nodes.length * 4;
  while (queue.length && safety-- > 0) {
    const id = queue.shift()!;
    const t = tiers.get(id) ?? 0;
    for (const next of outgoing.get(id) ?? []) {
      const cur = tiers.get(next) ?? -1;
      if (t + 1 > cur) {
        tiers.set(next, t + 1);
        if (!queue.includes(next)) queue.push(next);
      }
    }
  }
  // Any unassigned (cycle-only) nodes get max tier + 1
  let maxTier = 0;
  for (const t of tiers.values()) maxTier = Math.max(maxTier, t);
  for (const n of nodes) {
    if (!tiers.has(n.id)) tiers.set(n.id, maxTier + 1);
  }
  return tiers;
}

/**
 * Layout nodes in layered fashion. Mutates node x/y in place.
 * Returns group bounding boxes computed from tier clustering.
 */
export function layoutDiagram(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  opts: LayoutOptions,
): { groups: DiagramGroup[] } {
  const padding = opts.padding ?? 60;
  const tierGap = opts.tierGap ?? 220;
  const nodeGap = opts.nodeGap ?? 40;
  const direction = opts.direction ?? "LR";

  if (nodes.length === 0) return { groups: [] };

  const tiers = assignTiers(nodes, edges);

  // Group nodes by tier
  const byTier = new Map<number, DiagramNode[]>();
  for (const n of nodes) {
    const t = tiers.get(n.id) ?? 0;
    if (!byTier.has(t)) byTier.set(t, []);
    byTier.get(t)!.push(n);
  }

  const tierList = Array.from(byTier.keys()).sort((a, b) => a - b);
  const tierCount = tierList.length;

  // Position nodes
  if (direction === "LR") {
    const colWidth = (opts.width - 2 * padding) / Math.max(tierCount - 1, 1);
    for (const t of tierList) {
      const colNodes = byTier.get(t)!;
      const totalH = colNodes.reduce((acc, n) => acc + n.height, 0) + (colNodes.length - 1) * nodeGap;
      let y = (opts.height - totalH) / 2;
      if (y < padding) y = padding;
      const x = padding + t * colWidth;
      for (const n of colNodes) {
        n.x = x - n.width / 2;
        n.y = y;
        y += n.height + nodeGap;
      }
    }
  } else {
    // TB
    const rowHeight = (opts.height - 2 * padding) / Math.max(tierCount - 1, 1);
    for (const t of tierList) {
      const rowNodes = byTier.get(t)!;
      const totalW = rowNodes.reduce((acc, n) => acc + n.width, 0) + (rowNodes.length - 1) * nodeGap;
      let x = (opts.width - totalW) / 2;
      if (x < padding) x = padding;
      const y = padding + t * rowHeight;
      for (const n of rowNodes) {
        n.x = x;
        n.y = y - n.height / 2;
        x += n.width + nodeGap;
      }
    }
  }

  // Build a single background group covering whole canvas (optional)
  const groups: DiagramGroup[] = [];
  return { groups };
}

/**
 * Re-fit canvas dimensions to current node bbox with padding.
 */
export function fitCanvas(
  nodes: DiagramNode[],
  opts: { minWidth?: number; minHeight?: number; padding?: number } = {},
): { width: number; height: number } {
  const padding = opts.padding ?? 80;
  let maxX = opts.minWidth ?? 1200;
  let maxY = opts.minHeight ?? 800;
  for (const n of nodes) {
    maxX = Math.max(maxX, n.x + n.width + padding);
    maxY = Math.max(maxY, n.y + n.height + padding);
  }
  return { width: maxX, height: maxY };
}
