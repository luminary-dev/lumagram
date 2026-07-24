import dagre from "@dagrejs/dagre";
import { Position, type Node, type Edge } from "@xyflow/react";

export const NODE_WIDTH = 176;
export const NODE_HEIGHT = 96;
const GROUP_HEADER = 40;
const GROUP_PAD = 24;

/**
 * Recursive layout for nested groups. Each group's children are laid out with
 * dagre, giving the group its size; the group then participates as a single
 * box in its parent's layout. Cross-group edges rank the groups at the level
 * of their common ancestor.
 */
export function layoutGraph(nodes: Node[], edges: Edge[], direction: "LR" | "TB" = "LR"): Node[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const children = new Map<string | undefined, Node[]>();
  for (const n of nodes) {
    const list = children.get(n.parentId) ?? [];
    list.push(n);
    children.set(n.parentId, list);
  }

  const sizes = new Map<string, { width: number; height: number }>();
  const sizeOf = (n: Node) =>
    n.type === "group"
      ? sizes.get(n.id) ?? { width: 280, height: 160 }
      : { width: NODE_WIDTH, height: NODE_HEIGHT };

  // representative of `id` among the direct children of `parentId`
  const repOf = (id: string, parentId: string | undefined): string | undefined => {
    let cur = byId.get(id);
    while (cur) {
      if (cur.parentId === parentId) return cur.id;
      cur = cur.parentId ? byId.get(cur.parentId) : undefined;
    }
    return undefined;
  };

  const layoutLevel = (parentId: string | undefined): { width: number; height: number } => {
    const items = children.get(parentId) ?? [];
    // size nested groups first (bottom-up)
    for (const item of items) {
      if (item.type === "group") {
        const size = layoutLevel(item.id);
        sizes.set(item.id, {
          width: size.width + GROUP_PAD * 2,
          height: size.height + GROUP_HEADER + GROUP_PAD,
        });
      }
    }
    if (items.length === 0) return { width: 200, height: 80 };

    // dense graphs need more air between ranks so edge bundles stay readable
    const density = edges.length;
    const nodesep = density > 30 ? 76 : 56;
    const ranksep = density > 30 ? 180 : density > 15 ? 140 : 120;
    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: direction, nodesep, ranksep, marginx: 8, marginy: 8 });
    for (const item of items) {
      const s = sizeOf(item);
      g.setNode(item.id, { width: s.width, height: s.height });
    }
    for (const e of edges) {
      const s = repOf(e.source, parentId);
      const t = repOf(e.target, parentId);
      if (s && t && s !== t) g.setEdge(s, t);
    }
    dagre.layout(g);

    let maxX = 0;
    let maxY = 0;
    for (const item of items) {
      const pos = g.node(item.id);
      const s = sizeOf(item);
      const x = pos.x - s.width / 2;
      const y = pos.y - s.height / 2;
      item.position = {
        x: x + (parentId ? GROUP_PAD : 0),
        y: y + (parentId ? GROUP_HEADER : 0),
      };
      maxX = Math.max(maxX, x + s.width);
      maxY = Math.max(maxY, y + s.height);
      if (item.type !== "group") {
        item.sourcePosition = direction === "LR" ? Position.Right : Position.Bottom;
        item.targetPosition = direction === "LR" ? Position.Left : Position.Top;
      }
    }
    return { width: maxX, height: maxY };
  };

  layoutLevel(undefined);

  // apply computed sizes to group nodes; parents must precede children
  const ordered: Node[] = [];
  const emit = (parentId: string | undefined) => {
    for (const item of children.get(parentId) ?? []) {
      if (item.type === "group") {
        const s = sizes.get(item.id)!;
        item.width = s.width;
        item.height = s.height;
        ordered.push(item);
        emit(item.id);
      } else {
        ordered.push(item);
      }
    }
  };
  emit(undefined);
  return ordered;
}

/**
 * Spreads each node's connections across distinct handles (sorted by the
 * other endpoint's vertical position) so multiple arrows don't stack on a
 * single point. Nodes get `inCount`/`outCount` in data; edges get
 * `sourceHandle`/`targetHandle` ids (`s0…`, `t0…`).
 */
export function assignHandles(nodes: Node[], edges: Edge[]): { nodes: Node[]; edges: Edge[] } {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const absCenterY = (id: string): number => {
    let cur = byId.get(id);
    if (!cur) return 0;
    let y = cur.position.y + (cur.height ?? NODE_HEIGHT) / 2;
    while (cur?.parentId) {
      cur = byId.get(cur.parentId);
      if (cur) y += cur.position.y;
    }
    return y;
  };

  const newEdges = edges.map((e) => ({ ...e }));
  const outgoing = new Map<string, typeof newEdges>();
  const incoming = new Map<string, typeof newEdges>();
  for (const e of newEdges) {
    (outgoing.get(e.source) ?? outgoing.set(e.source, []).get(e.source)!).push(e);
    (incoming.get(e.target) ?? incoming.set(e.target, []).get(e.target)!).push(e);
  }
  for (const [, list] of outgoing) {
    list.sort((a, b) => absCenterY(a.target) - absCenterY(b.target));
    list.forEach((e, i) => (e.sourceHandle = `s${i}`));
  }
  for (const [, list] of incoming) {
    list.sort((a, b) => absCenterY(a.source) - absCenterY(b.source));
    list.forEach((e, i) => (e.targetHandle = `t${i}`));
  }

  const newNodes = nodes.map((n) =>
    n.type === "aws" || n.type === "group"
      ? {
          ...n,
          data: {
            ...n.data,
            outCount: outgoing.get(n.id)?.length ?? 0,
            inCount: incoming.get(n.id)?.length ?? 0,
          },
        }
      : n,
  );
  return { nodes: newNodes, edges: newEdges };
}
