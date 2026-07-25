import type { Node, Edge } from "@xyflow/react";
import { NODE_WIDTH, NODE_HEIGHT } from "./layout";

export interface RoutePoint {
  x: number;
  y: number;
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

  const outEdges = edges.map((e) => {
    const route = routed.get(e.id);
    if (!route) return e;
    return { ...e, data: { ...e.data, points: route.points, elkLabel: route.label } };
  });

  return { nodes: outNodes, edges: outEdges };
}
