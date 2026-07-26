import type { Node, Edge } from "@xyflow/react";
import { NODE_WIDTH, NODE_HEIGHT, assignHandles } from "./layout";

export interface RoutePoint {
  x: number;
  y: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// The icon inside an aws node: 44px square centered at x=88, top at 8px —
// matches the handle geometry in aws-node.tsx (ICON_EDGE_INSET/ICON_CENTER_Y).
const ICON_ANCHOR = { left: 60, top: 9, width: NODE_WIDTH - 120, height: 44 };

/** Liang-Barsky: parametric [tEnter, tExit] of a segment against a rect, or null. */
function clipSegment(
  a: RoutePoint,
  b: RoutePoint,
  r: Rect,
): { tEnter: number; tExit: number } | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let t0 = 0;
  let t1 = 1;
  const edges: Array<[number, number]> = [
    [-dx, a.x - r.x],
    [dx, r.x + r.w - a.x],
    [-dy, a.y - r.y],
    [dy, r.y + r.h - a.y],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return null;
      continue;
    }
    const t = q / p;
    if (p < 0) {
      if (t > t1) return null;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return null;
      if (t < t1) t1 = t;
    }
  }
  return { tEnter: t0, tExit: t1 };
}

const pointAt = (a: RoutePoint, b: RoutePoint, t: number): RoutePoint => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** Drops bend points that don't change direction (orthogonal routes love these). */
function simplifyRoute(pts: RoutePoint[]): RoutePoint[] {
  if (pts.length <= 2) return pts;
  const out: RoutePoint[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1];
    const b = pts[i];
    const c = pts[i + 1];
    const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    if (Math.abs(cross) > 0.5) out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/**
 * Layered layout via ELK (the engine behind draw.io-class tools).
 *
 * Compared to the dagre fallback it understands nested groups natively
 * (INCLUDE_CHILDREN), routes edges orthogonally AROUND nodes with explicit
 * bend points, keeps parallel edges apart, and computes collision-free label
 * positions. Edge routes land in `edge.data.points` (absolute coords) and
 * label anchors in `edge.data.elkLabel`.
 */
export async function layoutWithElk(
  nodes: Node[],
  edges: Edge[],
  direction: "LR" | "TB",
): Promise<{ nodes: Node[]; edges: Edge[] }> {
  const { default: ELK } = await import("elkjs/lib/elk.bundled.js");
  const elk = new ELK();

  const byId = new Map(nodes.map((n) => [n.id, n]));

  // parent chain (nearest first, ending with undefined = root)
  const chainOf = (id: string): (string | undefined)[] => {
    const chain: (string | undefined)[] = [];
    let cur = byId.get(id);
    while (cur?.parentId) {
      chain.push(cur.parentId);
      cur = byId.get(cur.parentId);
    }
    chain.push(undefined);
    return chain;
  };

  // ELK wants each edge inside the closest common ancestor of its endpoints.
  // An edge whose endpoint IS a group belongs no deeper than that group's parent.
  const containerOf = (source: string, target: string): string | undefined => {
    const sourceChain = chainOf(source);
    const targetSet = new Set(chainOf(target));
    for (const c of sourceChain) {
      if (targetSet.has(c)) return c;
    }
    return undefined;
  };

  const labelText = (n: Node) => String((n.data as { label?: string })?.label ?? n.id);
  const estimateNodeHeight = (n: Node) => {
    const label = labelText(n);
    const sub = (n.data as { serviceLabel?: string })?.serviceLabel;
    let h = NODE_HEIGHT;
    if (label.length > 24) h += 14;
    if (sub && sub.length > 24) h += 12;
    return h;
  };

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const elkNodes = new Map<string, any>();
  for (const n of nodes) {
    if (n.type === "group") {
      elkNodes.set(n.id, {
        id: n.id,
        children: [],
        edges: [],
        layoutOptions: {
          "elk.padding": "[top=56,left=28,bottom=28,right=28]",
        },
      });
    } else {
      elkNodes.set(n.id, { id: n.id, width: NODE_WIDTH, height: estimateNodeHeight(n) });
    }
  }

  const graph: any = {
    id: "__root__",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": direction === "LR" ? "RIGHT" : "DOWN",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      "elk.layered.spacing.nodeNodeBetweenLayers": "96",
      "elk.spacing.nodeNode": "56",
      "elk.spacing.edgeNode": "28",
      "elk.spacing.edgeEdge": "14",
      "elk.layered.spacing.edgeNodeBetweenLayers": "28",
      "elk.layered.spacing.edgeEdgeBetweenLayers": "12",
      "elk.spacing.edgeLabel": "6",
      "elk.edgeLabels.inline": "true",
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
      "elk.separateConnectedComponents": "true",
      "elk.spacing.componentComponent": "88",
    },
    children: [],
    edges: [],
  };

  for (const n of nodes) {
    const elkNode = elkNodes.get(n.id)!;
    if (n.parentId && elkNodes.has(n.parentId)) elkNodes.get(n.parentId)!.children.push(elkNode);
    else graph.children.push(elkNode);
  }

  const edgeContainers = new Map<string, string | undefined>();
  for (const e of edges) {
    if (!byId.has(e.source) || !byId.has(e.target) || e.source === e.target) continue;
    const container = containerOf(e.source, e.target);
    edgeContainers.set(e.id, container);
    const holder = container ? elkNodes.get(container)! : graph;
    const text = e.label == null ? "" : String(e.label);
    holder.edges.push({
      id: e.id,
      sources: [e.source],
      targets: [e.target],
      ...(text
        ? { labels: [{ text, width: Math.min(230, text.length * 6.4 + 14), height: 20 }] }
        : {}),
    });
  }

  const result = await elk.layout(graph);

  // ---- read back positions (ELK child coords are parent-relative, like React Flow) ----
  const positioned = new Map<string, { x: number; y: number; width: number; height: number }>();
  const absOffset = new Map<string | undefined, RoutePoint>();
  absOffset.set(undefined, { x: 0, y: 0 });

  const walkNodes = (elkNode: any, parentAbs: RoutePoint) => {
    for (const child of elkNode.children ?? []) {
      positioned.set(child.id, { x: child.x, y: child.y, width: child.width, height: child.height });
      const abs = { x: parentAbs.x + child.x, y: parentAbs.y + child.y };
      absOffset.set(child.id, abs);
      walkNodes(child, abs);
    }
  };
  walkNodes(result, { x: 0, y: 0 });

  // ---- collect routed edges from every hierarchy level ----
  const routed = new Map<string, { points: RoutePoint[]; label?: RoutePoint }>();
  const walkEdges = (elkNode: any) => {
    for (const e of elkNode.edges ?? []) {
      // ELK's output `container` names the node the section coords are relative
      // to — it can differ from the container we PUT the edge in (e.g. an edge
      // whose endpoint is its own enclosing group gets coords relative to that
      // group). Trust the output; fall back to our input container if absent.
      const containerId: string | undefined =
        e.container !== undefined
          ? e.container === "__root__"
            ? undefined
            : e.container
          : edgeContainers.get(e.id);
      const containerAbs = absOffset.get(containerId) ?? { x: 0, y: 0 };
      const section = e.sections?.[0];
      if (!section) continue;
      const points = [section.startPoint, ...(section.bendPoints ?? []), section.endPoint].map(
        (p: RoutePoint) => ({ x: p.x + containerAbs.x, y: p.y + containerAbs.y }),
      );
      const lab = e.labels?.[0];
      routed.set(e.id, {
        points,
        label: lab
          ? { x: lab.x + lab.width / 2 + containerAbs.x, y: lab.y + lab.height / 2 + containerAbs.y }
          : undefined,
      });
    }
    for (const child of elkNode.children ?? []) walkEdges(child);
  };
  walkEdges(result);
  /* eslint-enable @typescript-eslint/no-explicit-any */

  // parents must precede children in React Flow's node array
  const childrenOf = new Map<string | undefined, Node[]>();
  for (const n of nodes) {
    const list = childrenOf.get(n.parentId) ?? [];
    list.push(n);
    childrenOf.set(n.parentId, list);
  }
  const outNodes: Node[] = [];
  const emit = (parentId: string | undefined) => {
    for (const n of childrenOf.get(parentId) ?? []) {
      const pos = positioned.get(n.id);
      if (!pos) continue;
      const next: Node = { ...n, position: { x: pos.x, y: pos.y } };
      if (n.type === "group") {
        next.width = pos.width;
        next.height = pos.height;
      }
      outNodes.push(next);
      if (n.type === "group") emit(n.id);
    }
  };
  emit(undefined);

  // ---- straighten: a direct, unobstructed connection renders as a straight
  // line from icon/box edge to icon/box edge instead of an orthogonal detour ----
  const nodeRect = (id: string): Rect | undefined => {
    const abs = absOffset.get(id);
    const pos = positioned.get(id);
    if (!abs || !pos) return undefined;
    return { x: abs.x, y: abs.y, w: pos.width, h: pos.height };
  };
  // where arrows should visually attach: the icon for plain nodes, the whole box for groups
  const anchorRect = (id: string): Rect | undefined => {
    const n = byId.get(id);
    const r = nodeRect(id);
    if (!n || !r) return undefined;
    if (n.type !== "aws") return r;
    return { x: r.x + ICON_ANCHOR.left, y: r.y + ICON_ANCHOR.top, w: ICON_ANCHOR.width, h: ICON_ANCHOR.height };
  };
  const center = (r: Rect): RoutePoint => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const inflate = (r: Rect, m: number): Rect => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });

  // parallel edges between the same pair keep their ELK-separated routes —
  // straightening both would stack them on the same line
  const pairCount = new Map<string, number>();
  for (const e of edges) {
    const key = [e.source, e.target].sort().join("|");
    pairCount.set(key, (pairCount.get(key) ?? 0) + 1);
  }

  for (const e of edges) {
    const route = routed.get(e.id);
    if (!route) continue;
    route.points = simplifyRoute(route.points);
    if ((pairCount.get([e.source, e.target].sort().join("|")) ?? 0) > 1) continue;
    const sRect = anchorRect(e.source);
    const tRect = anchorRect(e.target);
    if (!sRect || !tRect) continue;
    let a = center(sRect);
    let b = center(tRect);
    // only straighten axis-aligned connections — diagonals keep their
    // orthogonal ELK route (diagonal arrows read as sloppy)
    const ALIGN_TOL = 8;
    if (Math.abs(a.y - b.y) <= ALIGN_TOL) {
      const y = (a.y + b.y) / 2;
      a = { x: a.x, y };
      b = { x: b.x, y };
    } else if (Math.abs(a.x - b.x) <= ALIGN_TOL) {
      const x = (a.x + b.x) / 2;
      a = { x, y: a.y };
      b = { x, y: b.y };
    } else {
      continue;
    }
    // blocked by any node that isn't an endpoint or an enclosing group?
    const sAncestors = new Set(chainOf(e.source));
    const tAncestors = new Set(chainOf(e.target));
    let blocked = false;
    for (const n of nodes) {
      if (n.id === e.source || n.id === e.target) continue;
      if (n.type === "title") continue;
      if (n.type === "group" && (sAncestors.has(n.id) || tAncestors.has(n.id))) continue;
      const r = nodeRect(n.id);
      if (!r) continue;
      const hit = clipSegment(a, b, inflate(r, 6));
      if (hit && hit.tExit > 0 && hit.tEnter < 1) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;
    // clip the center-to-center segment to the anchor boundaries so the
    // arrowhead lands exactly on the icon/box edge
    const sClip = clipSegment(a, b, sRect);
    const tClip = clipSegment(a, b, tRect);
    if (!sClip || !tClip || tClip.tEnter <= sClip.tExit) continue; // overlapping anchors
    route.points = [pointAt(a, b, sClip.tExit), pointAt(a, b, tClip.tEnter)];
    route.label = undefined;
  }

  const outEdges = edges.map((e) => {
    const route = routed.get(e.id);
    if (!route) return e;
    return { ...e, data: { ...e.data, points: route.points, elkLabel: route.label } };
  });

  // fan connections across distinct handles — this is what invalidated edges
  // (drag, box toggle) fall back to, so they must not stack on one point
  return assignHandles(outNodes, outEdges);
}
