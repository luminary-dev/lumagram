"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  getViewportForBounds,
  useReactFlow,
  useUpdateNodeInternals,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
} from "@xyflow/react";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import {
  Download,
  Loader2,
  Lock,
  LockOpen,
  Maximize,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  AlignHorizontalSpaceAround,
  AlignVerticalSpaceAround,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { searchCatalog, themedIcon, type CatalogEntry } from "@/lib/catalog";
import { AwsNode } from "@/components/aws-node";
import { GroupNode } from "@/components/group-node";
import { TitleNode } from "@/components/title-node";
import { EditableEdge, type LabelPos } from "@/components/editable-edge";
import { NODE_WIDTH, NODE_HEIGHT } from "@/lib/layout";

import "@xyflow/react/dist/style.css";

const nodeTypes = { aws: AwsNode, group: GroupNode, title: TitleNode };
const edgeTypes = { editable: EditableEdge };

const EXPORT_PADDING = 48;
const MIN_EXPORT_SIZE = 320;

function ExportButton() {
  // instance getNodesBounds resolves parent-relative child positions to absolute
  const { getNodes, getNodesBounds } = useReactFlow();
  const [exporting, setExporting] = useState(false);

  const onExport = useCallback(async () => {
    const nodes = getNodes();
    if (nodes.length === 0) {
      toast.error("Nothing to export yet — generate a diagram first.");
      return;
    }
    const viewportEl = document.querySelector<HTMLElement>(".react-flow__viewport");
    if (!viewportEl) return;

    setExporting(true);
    try {
      const bounds = getNodesBounds(nodes);
      const width = Math.max(Math.ceil(bounds.width) + EXPORT_PADDING * 2, MIN_EXPORT_SIZE);
      const height = Math.max(Math.ceil(bounds.height) + EXPORT_PADDING * 2, MIN_EXPORT_SIZE);
      const viewport = getViewportForBounds(bounds, width, height, 0.5, 2, 0.06);
      const isTransparent = (c: string) => !c || c === "transparent" || /rgba\(\s*\d+,\s*\d+,\s*\d+,\s*0\s*\)/.test(c);
      const candidates = [
        document.querySelector<HTMLElement>(".react-flow"),
        document.body,
        document.documentElement,
      ];
      let backgroundColor = "#ffffff";
      for (const el of candidates) {
        if (!el) continue;
        const c = getComputedStyle(el).backgroundColor;
        if (!isTransparent(c)) {
          backgroundColor = c;
          break;
        }
      }

      // Render as sharp as the browser allows: target 3x, clamped to canvas
      // limits (~150M px area / 16k per side). If the browser still refuses
      // (e.g. iOS Safari), retry at progressively lower ratios.
      const idealRatio = Math.max(
        1,
        Math.min(3, Math.sqrt(150_000_000 / (width * height)), 16_000 / Math.max(width, height)),
      );
      let dataUrl = "";
      let usedRatio = idealRatio;
      for (const ratio of [idealRatio, idealRatio / 1.5, idealRatio / 2, 1]) {
        try {
          dataUrl = await toPng(viewportEl, {
            backgroundColor,
            width,
            height,
            pixelRatio: ratio,
            style: {
              width: `${width}px`,
              height: `${height}px`,
              transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
            },
          });
          usedRatio = ratio;
          if (dataUrl && dataUrl.length > 200) break; // guard against silently blank canvases
        } catch {
          /* canvas too large on this browser — try smaller */
        }
      }
      if (!dataUrl || dataUrl.length <= 200) throw new Error("export produced an empty image");
      if (usedRatio < 2) toast.info("Very large diagram — exported at reduced resolution.");

      const title = nodes.find((n) => n.type === "title");
      const slug = String(title?.data.label ?? "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const link = document.createElement("a");
      link.download = `${slug || "architecture-diagram"}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("PNG downloaded.");
    } catch (err) {
      console.error(err);
      toast.error("Export failed. Try again.");
    } finally {
      setExporting(false);
    }
  }, [getNodes, getNodesBounds]);

  return (
    <Button size="sm" onClick={onExport} disabled={exporting}>
      {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      Download PNG
    </Button>
  );
}

function AutoFit({ trigger }: { trigger: number }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    if (trigger > 0) {
      requestAnimationFrame(() => fitView({ padding: 0.15, maxZoom: 1.25, duration: 300 }));
    }
  }, [trigger, fitView]);
  return null;
}

type AlignOp = "left" | "centerX" | "right" | "top" | "centerY" | "bottom" | "distributeX" | "distributeY";

const ALIGN_BUTTONS: Array<{ op: AlignOp; icon: React.ElementType; title: string }> = [
  { op: "left", icon: AlignStartVertical, title: "Align left" },
  { op: "centerX", icon: AlignCenterVertical, title: "Align horizontal centers" },
  { op: "right", icon: AlignEndVertical, title: "Align right" },
  { op: "top", icon: AlignStartHorizontal, title: "Align top" },
  { op: "centerY", icon: AlignCenterHorizontal, title: "Align vertical centers" },
  { op: "bottom", icon: AlignEndHorizontal, title: "Align bottom" },
  { op: "distributeX", icon: AlignHorizontalSpaceAround, title: "Distribute horizontally" },
  { op: "distributeY", icon: AlignVerticalSpaceAround, title: "Distribute vertically" },
];

function nodeSize(n: Node): { w: number; h: number } {
  return {
    w: n.measured?.width ?? n.width ?? NODE_WIDTH,
    h: n.measured?.height ?? n.height ?? NODE_HEIGHT,
  };
}

function alignNodes(
  nodes: Node[],
  selectedIds: Set<string>,
  op: AlignOp,
): { nodes: Node[]; moved: string[] } {
  const selected = nodes.filter((n) => selectedIds.has(n.id));
  if (selected.length < 2) return { nodes, moved: [] };
  // Only align nodes sharing a parent — mixed-parent coords aren't comparable.
  const parent = selected[0].parentId;
  const targets = selected.filter((n) => n.parentId === parent);
  if (targets.length < 2) return { nodes, moved: [] };

  const pos = new Map<string, { x: number; y: number }>();
  const boxes = targets.map((n) => ({ n, ...nodeSize(n) }));

  if (op === "distributeX" || op === "distributeY") {
    const horizontal = op === "distributeX";
    const sorted = [...boxes].sort((a, b) =>
      horizontal ? a.n.position.x - b.n.position.x : a.n.position.y - b.n.position.y,
    );
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const totalSpan = horizontal
      ? last.n.position.x + last.w - first.n.position.x
      : last.n.position.y + last.h - first.n.position.y;
    const sizeSum = sorted.reduce((acc, b) => acc + (horizontal ? b.w : b.h), 0);
    const gap = (totalSpan - sizeSum) / (sorted.length - 1);
    let cursor = horizontal ? first.n.position.x : first.n.position.y;
    for (const b of sorted) {
      pos.set(b.n.id, horizontal ? { x: cursor, y: b.n.position.y } : { x: b.n.position.x, y: cursor });
      cursor += (horizontal ? b.w : b.h) + gap;
    }
  } else {
    const lefts = boxes.map((b) => b.n.position.x);
    const rights = boxes.map((b) => b.n.position.x + b.w);
    const tops = boxes.map((b) => b.n.position.y);
    const bottoms = boxes.map((b) => b.n.position.y + b.h);
    for (const b of boxes) {
      const p = { ...b.n.position };
      if (op === "left") p.x = Math.min(...lefts);
      if (op === "right") p.x = Math.max(...rights) - b.w;
      if (op === "centerX") p.x = (Math.min(...lefts) + Math.max(...rights)) / 2 - b.w / 2;
      if (op === "top") p.y = Math.min(...tops);
      if (op === "bottom") p.y = Math.max(...bottoms) - b.h;
      if (op === "centerY") p.y = (Math.min(...tops) + Math.max(...bottoms)) / 2 - b.h / 2;
      pos.set(b.n.id, p);
    }
  }

  const moved = targets
    .filter((n) => {
      const p = pos.get(n.id);
      return p && (p.x !== n.position.x || p.y !== n.position.y);
    })
    .map((n) => n.id);
  return {
    nodes: nodes.map((n) => (pos.has(n.id) ? { ...n, position: pos.get(n.id)! } : n)),
    moved,
  };
}

/** Dimmed variant of a stroke color; non-hex colors dim via strokeOpacity instead. */
function fade(color: string): { color: string; opacity?: number } {
  const m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.exec(color);
  if (!m) return { color, opacity: 0.12 };
  let rgb = m[1];
  if (rgb.length === 3) rgb = rgb.replace(/./g, (ch) => ch + ch);
  return { color: `#${rgb.slice(0, 6)}1C` };
}

const FLOW_COLOR_NAMES: Record<string, string> = {
  "#1A1A1A": "black",
  "#64748B": "gray",
  "#2563EB": "blue",
  "#16A34A": "green",
  "#DC2626": "red",
  "#EA580C": "orange",
  "#7C3AED": "violet",
  "#E5E5E5": "light",
};

export interface ManualEdgeOptions {
  color: string;
  variant: string;
  dash?: string;
}

interface DiagramCanvasProps {
  nodes: Node[];
  edges: Edge[];
  fitTrigger: number;
  edgeOptions: ManualEdgeOptions;
  onNodesChange: (updater: (nodes: Node[]) => Node[]) => void;
  onEdgesChange: (updater: (edges: Edge[]) => Edge[]) => void;
  onSelectLine?: (line: number) => void;
  /** Fired after structural manual edits (add/connect/rename/delete/icon swap). */
  onManualChange?: () => void;
  /**
   * Called synchronously just before a structural manual edit is applied
   * (delete/connect/drop/rename/icon swap), so the parent can snapshot state for undo.
   */
  onBeforeChange?: () => void;
  /** Layout lock: panning/zooming stays free, but nodes can't be dragged,
      connected, deleted or label-rerouted — protects against accidental moves. */
  locked?: boolean;
  onLockedChange?: (locked: boolean) => void;
}

let manualIdCounter = 0;

export function DiagramCanvas({
  nodes,
  edges,
  fitTrigger,
  edgeOptions,
  onNodesChange,
  onEdgesChange,
  onSelectLine,
  onManualChange,
  onBeforeChange,
  locked = false,
  onLockedChange,
}: DiagramCanvasProps) {
  const { screenToFlowPosition, flowToScreenPosition, fitView } = useReactFlow();
  const updateNodeInternals = useUpdateNodeInternals();
  const { resolvedTheme } = useTheme();

  // right-click icon picker
  const [iconMenu, setIconMenu] = useState<{ nodeId: string; x: number; y: number } | null>(null);
  const [iconQuery, setIconQuery] = useState("");
  const iconResults = useMemo(
    () => (iconMenu ? searchCatalog(iconQuery, 24).entries : []),
    [iconMenu, iconQuery],
  );
  const applyIcon = useCallback(
    (entry: CatalogEntry) => {
      if (!iconMenu) return;
      onBeforeChange?.();
      onNodesChange((current) =>
        current.map((n) => {
          if (n.id !== iconMenu.nodeId) return n;
          return n.type === "group"
            ? { ...n, data: { ...n.data, icon: entry.icon } }
            : { ...n, data: { ...n.data, icon: entry.icon, serviceLabel: entry.label, unknown: false } };
        }),
      );
      setIconMenu(null);
      onManualChange?.();
    },
    [iconMenu, onNodesChange, onManualChange, onBeforeChange],
  );

  const openIconMenu = useCallback((nodeId: string, x: number, y: number) => {
    setIconQuery("");
    setRename(null);
    setIconMenu({ nodeId, x, y });
  }, []);

  /** Did the gesture land on the node's icon image (vs its label/body)? */
  const isIconTarget = (e: React.MouseEvent) =>
    !!(e.target as HTMLElement).closest?.("img");
  // moving a node invalidates its ELK-computed edge routes — those edges fall
  // back to live smoothstep routing so arrows follow the node
  const invalidateRoutes = useCallback(
    (movedIds: string[]) => {
      if (movedIds.length === 0) return;
      const affected = new Set(movedIds);
      let grew = true;
      while (grew) {
        grew = false;
        for (const n of nodes) {
          if (n.parentId && affected.has(n.parentId) && !affected.has(n.id)) {
            affected.add(n.id);
            grew = true;
          }
        }
      }
      onEdgesChange((current) => {
        let changed = false;
        const next = current.map((e) => {
          if (!e.data?.points || (!affected.has(e.source) && !affected.has(e.target))) return e;
          changed = true;
          return { ...e, data: { ...e.data, points: undefined, elkLabel: undefined } };
        });
        return changed ? next : current;
      });
    },
    [onEdgesChange, nodes],
  );

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const hasRemove = changes.some((c) => c.type === "remove");
      if (hasRemove) onBeforeChange?.();
      onNodesChange((current) => applyNodeChanges(changes, current));
      if (hasRemove) onManualChange?.();
      invalidateRoutes(changes.flatMap((c) => (c.type === "position" ? [c.id] : [])));
    },
    [onNodesChange, invalidateRoutes, onManualChange, onBeforeChange],
  );

  // Single-click actions run on a short delay so a double-click (rename) can
  // cancel them — otherwise the code-highlight would steal focus from the
  // inline editor and close it instantly.
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelPendingClick = useCallback(() => {
    if (clickTimer.current) {
      clearTimeout(clickTimer.current);
      clickTimer.current = null;
    }
  }, []);

  useEffect(() => cancelPendingClick, [cancelPendingClick]);

  // click an icon: toggle its box + highlight its source line; groups highlight only
  const handleNodeClick = useCallback(
    (e: React.MouseEvent, node: Node) => {
      if (e.shiftKey) return; // shift is the multi-select modifier
      if (e.detail > 1) return; // part of a double-click
      cancelPendingClick();
      clickTimer.current = setTimeout(() => {
        if (typeof node.data.line === "number") onSelectLine?.(node.data.line);
        if (node.type !== "aws") return;
        onNodesChange((current) =>
          current.map((n) =>
            n.id === node.id ? { ...n, data: { ...n.data, boxed: !n.data.boxed } } : n,
          ),
        );
        // toggling the box moves the node's arrow anchors (icon edge <-> box
        // edge) — drop precomputed ELK routes so arrows reattach correctly
        onEdgesChange((current) =>
          current.map((e) =>
            e.data?.points && (e.source === node.id || e.target === node.id)
              ? { ...e, data: { ...e.data, points: undefined, elkLabel: undefined } }
              : e,
          ),
        );
        // the handles physically move (icon edge <-> box edge) but React Flow
        // caches their measured positions — without this the edge endpoints
        // (and the arrowhead) stay at the old icon anchor, hidden under the box
        setTimeout(() => updateNodeInternals(node.id), 60);
      }, 230);
    },
    [onNodesChange, onEdgesChange, onSelectLine, cancelPendingClick, updateNodeInternals],
  );

  // When a node is dropped, grow every ancestor group so its children stay
  // inside (with the same padding ELK uses). Growing left/up shifts the group
  // origin and compensates children, so nothing moves visually.
  const GROUP_PAD = 28;
  const GROUP_HEADER = 56;
  const handleNodeDragStop = useCallback(
    (_: unknown, __: Node, dragged: Node[]) => {
      // compute from the settled nodes prop (drag positions are already applied)
      let next = nodes;
      const touchedGroups: string[] = [];
      const idOf = () => new Map(next.map((n) => [n.id, n]));
      const pending = new Set(
        dragged.map((d) => idOf().get(d.id)?.parentId).filter((p): p is string => !!p),
      );
      const seen = new Set<string>();
      while (pending.size) {
        const groupId: string = pending.values().next().value!;
        pending.delete(groupId);
        if (seen.has(groupId)) continue;
        seen.add(groupId);
        const group = idOf().get(groupId);
        if (!group || group.type !== "group") continue;
        const children = next.filter((n) => n.parentId === groupId);
        if (children.length === 0) continue;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const c of children) {
          const s = nodeSize(c);
          minX = Math.min(minX, c.position.x);
          minY = Math.min(minY, c.position.y);
          maxX = Math.max(maxX, c.position.x + s.w);
          maxY = Math.max(maxY, c.position.y + s.h);
        }
        const dx = Math.min(0, minX - GROUP_PAD);
        const dy = Math.min(0, minY - GROUP_HEADER);
        const curW = group.width ?? nodeSize(group).w;
        const curH = group.height ?? nodeSize(group).h;
        const newW = Math.max(curW, maxX - dx + GROUP_PAD);
        const newH = Math.max(curH, maxY - dy + GROUP_PAD);
        if (dx !== 0 || dy !== 0 || newW !== curW || newH !== curH) {
          touchedGroups.push(groupId);
          next = next.map((n) => {
            if (n.id === groupId) {
              return {
                ...n,
                position: { x: n.position.x + dx, y: n.position.y + dy },
                width: newW,
                height: newH,
              };
            }
            if (n.parentId === groupId) {
              return { ...n, position: { x: n.position.x - dx, y: n.position.y - dy } };
            }
            return n;
          });
          if (group.parentId) pending.add(group.parentId);
        }
      }
      if (touchedGroups.length === 0) return;
      const finalNodes = next;
      onNodesChange(() => finalNodes);
      // resized/moved groups shift their border anchors — reroute their arrows
      onEdgesChange((current) =>
        current.map((e) =>
          e.data?.points && (touchedGroups.includes(e.source) || touchedGroups.includes(e.target))
            ? { ...e, data: { ...e.data, points: undefined, elkLabel: undefined } }
            : e,
        ),
      );
    },
    [nodes, onNodesChange, onEdgesChange],
  );

  const handleEdgeClick = useCallback(
    (e: React.MouseEvent, edge: Edge) => {
      if (e.shiftKey) return; // shift is the multi-select modifier
      if (e.detail > 1) return; // part of a double-click
      cancelPendingClick();
      clickTimer.current = setTimeout(() => {
        setSelectedEdgeId((cur) => (cur === edge.id ? null : edge.id));
        if (typeof edge.data?.line === "number") onSelectLine?.(edge.data.line);
      }, 230);
    },
    [onSelectLine, cancelPendingClick],
  );

  // RF edge changes (selection, Backspace deletion) applied to controlled state
  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const removedIds = changes.flatMap((c) => (c.type === "remove" ? [c.id] : []));
      if (removedIds.length > 0) onBeforeChange?.();
      onEdgesChange((current) => applyEdgeChanges(changes, current));
      if (removedIds.length > 0) {
        setSelectedEdgeId((cur) => (cur && removedIds.includes(cur) ? null : cur));
        onManualChange?.();
      }
    },
    [onEdgesChange, onManualChange, onBeforeChange],
  );

  // drag between connection dots to draw a new arrow
  const handleConnect = useCallback(
    (conn: Connection) => {
      onBeforeChange?.();
      manualIdCounter += 1;
      const { color, variant, dash } = edgeOptions;
      onEdgesChange((current) => [
        ...current,
        {
          id: `e-manual-${manualIdCounter}-${conn.source}-${conn.target}`,
          source: conn.source,
          target: conn.target,
          sourceHandle: conn.sourceHandle,
          targetHandle: conn.targetHandle,
          type: "editable",
          data: { variant },
          style: {
            stroke: color,
            strokeWidth: 1.3,
            strokeOpacity: 0.92,
            ...(dash ? { strokeDasharray: dash } : {}),
          },
          markerEnd: { type: MarkerType.ArrowClosed, color, width: 15, height: 15 },
        },
      ]);
      onManualChange?.();
    },
    [onEdgesChange, edgeOptions, onManualChange, onBeforeChange],
  );

  // drop an icon dragged from the palette to create a node in place
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      const raw = e.dataTransfer.getData("application/diagram-icon");
      if (!raw) return;
      e.preventDefault();
      try {
        const { icon, label, serviceLabel } = JSON.parse(raw);
        const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });

        // hit-test group boxes so a drop inside one parents the new node
        // (child positions are parent-relative)
        const byId = new Map(nodes.map((n) => [n.id, n]));
        const absPos = (n: Node) => {
          let x = n.position.x;
          let y = n.position.y;
          let cur = n.parentId ? byId.get(n.parentId) : undefined;
          while (cur) {
            x += cur.position.x;
            y += cur.position.y;
            cur = cur.parentId ? byId.get(cur.parentId) : undefined;
          }
          return { x, y };
        };
        const depth = (n: Node) => {
          let d = 0;
          let cur = n.parentId ? byId.get(n.parentId) : undefined;
          while (cur) {
            d += 1;
            cur = cur.parentId ? byId.get(cur.parentId) : undefined;
          }
          return d;
        };
        let parent: Node | undefined;
        for (const g of nodes) {
          if (g.type !== "group") continue;
          const p = absPos(g);
          const w = g.measured?.width ?? g.width ?? (typeof g.style?.width === "number" ? g.style.width : 0);
          const h = g.measured?.height ?? g.height ?? (typeof g.style?.height === "number" ? g.style.height : 0);
          if (pos.x < p.x || pos.x > p.x + w || pos.y < p.y || pos.y > p.y + h) continue;
          if (!parent || depth(g) > depth(parent)) parent = g;
        }
        const origin = parent ? absPos(parent) : { x: 0, y: 0 };

        onBeforeChange?.();
        manualIdCounter += 1;
        onNodesChange((current) => [
          ...current,
          {
            id: `n-manual-${manualIdCounter}`,
            type: "aws",
            position: { x: pos.x - NODE_WIDTH / 2 - origin.x, y: pos.y - NODE_HEIGHT / 2 - origin.y },
            ...(parent ? { parentId: parent.id } : {}),
            data: { label, icon, serviceLabel },
          },
        ]);
        onManualChange?.();
      } catch {
        /* not our payload */
      }
    },
    [nodes, onNodesChange, screenToFlowPosition, onManualChange, onBeforeChange],
  );

  // double-click renames a node / edits an edge label via an inline editor
  const [rename, setRename] = useState<{
    kind: "node" | "edge";
    id: string;
    value: string;
    x: number;
    y: number;
  } | null>(null);

  // double-click / right-click are target-aware: on the icon → icon picker,
  // on the label/body → rename editor
  const handleNodeEditGesture = useCallback(
    (e: React.MouseEvent, node: Node) => {
      cancelPendingClick();
      if (node.type !== "aws" && node.type !== "group" && node.type !== "title") return;
      if (isIconTarget(e) && node.type !== "title") {
        openIconMenu(node.id, e.clientX, e.clientY);
        return;
      }
      setIconMenu(null);
      setRename({
        kind: "node",
        id: node.id,
        value: String(node.data.label ?? ""),
        x: e.clientX,
        y: e.clientY,
      });
    },
    [cancelPendingClick, openIconMenu],
  );

  const handleNodeDoubleClick = useCallback(
    (e: React.MouseEvent, node: Node) => handleNodeEditGesture(e, node),
    [handleNodeEditGesture],
  );

  const handleNodeContextMenu = useCallback(
    (e: React.MouseEvent, node: Node) => {
      e.preventDefault();
      handleNodeEditGesture(e, node);
    },
    [handleNodeEditGesture],
  );

  const handleEdgeDoubleClick = useCallback((e: React.MouseEvent, edge: Edge) => {
    cancelPendingClick();
    setIconMenu(null);
    setRename({
      kind: "edge",
      id: edge.id,
      value: edge.label == null ? "" : String(edge.label),
      x: e.clientX,
      y: e.clientY,
    });
  }, [cancelPendingClick]);

  const handleEdgeContextMenu = useCallback(
    (e: React.MouseEvent, edge: Edge) => {
      e.preventDefault();
      handleEdgeDoubleClick(e, edge);
    },
    [handleEdgeDoubleClick],
  );

  const commitRename = useCallback(() => {
    if (!rename) return;
    const value = rename.value.trim();
    if (rename.kind === "node") {
      const node = nodes.find((n) => n.id === rename.id);
      if (value && node && String(node.data.label ?? "") !== value) {
        onBeforeChange?.();
        onNodesChange((current) =>
          current.map((n) => (n.id === rename.id ? { ...n, data: { ...n.data, label: value } } : n)),
        );
        onManualChange?.();
      }
    } else {
      const edge = edges.find((e) => e.id === rename.id);
      const prev = edge?.label == null ? "" : String(edge.label);
      if (edge && prev !== value) {
        onBeforeChange?.();
        onEdgesChange((current) =>
          current.map((e) => (e.id === rename.id ? { ...e, label: value || undefined } : e)),
        );
        onManualChange?.();
      }
    }
    setRename(null);
  }, [rename, nodes, edges, onNodesChange, onEdgesChange, onManualChange, onBeforeChange]);

  // keyboard: with exactly one node selected, F2 renames and "i" opens the icon picker
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "F2" && e.key !== "i") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      )
        return;
      const selected = nodes.filter((n) => n.selected);
      if (selected.length !== 1) return;
      const node = selected[0];
      // absolute center: child positions are parent-relative
      const byId = new Map(nodes.map((n) => [n.id, n]));
      let x = node.position.x;
      let y = node.position.y;
      let cur = node.parentId ? byId.get(node.parentId) : undefined;
      while (cur) {
        x += cur.position.x;
        y += cur.position.y;
        cur = cur.parentId ? byId.get(cur.parentId) : undefined;
      }
      const { w, h } = nodeSize(node);
      const screen = flowToScreenPosition({ x: x + w / 2, y: y + h / 2 });
      e.preventDefault();
      if (e.key === "F2") {
        setIconMenu(null);
        setRename({
          kind: "node",
          id: node.id,
          value: String(node.data.label ?? ""),
          x: screen.x,
          y: screen.y,
        });
      } else if (node.type !== "title") {
        openIconMenu(node.id, screen.x, screen.y);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nodes, flowToScreenPosition, openIconMenu]);

  // ---- layout lock: guard against accidental moves while panning around ----
  const toggleLock = useCallback(() => {
    const next = !locked;
    onLockedChange?.(next);
    toast.info(next ? "Layout locked — pan and zoom freely, nothing moves." : "Layout unlocked.");
  }, [locked, onLockedChange]);

  // right-click on empty canvas: small context menu (lock toggle, fit view)
  const [paneMenu, setPaneMenu] = useState<{ x: number; y: number } | null>(null);
  const handlePaneContextMenu = useCallback((e: React.MouseEvent | MouseEvent) => {
    e.preventDefault();
    setRename(null);
    setIconMenu(null);
    setPaneMenu({ x: e.clientX, y: e.clientY });
  }, []);

  // "L" toggles the lock (unless typing)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "l" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      )
        return;
      e.preventDefault();
      toggleLock();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleLock]);

  // dragging an edge label sets a waypoint the arrow routes through
  const handleLabelMove = useCallback(
    (edgeId: string, pos: LabelPos | null) =>
      onEdgesChange((current) =>
        current.map((e) =>
          e.id === edgeId ? { ...e, data: { ...e.data, labelPos: pos ?? undefined } } : e,
        ),
      ),
    [onEdgesChange],
  );

  const edgesWithHandlers = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        data: { ...e.data, onLabelMove: locked ? undefined : handleLabelMove },
      })),
    [edges, handleLabelMove, locked],
  );

  const selectedIds = useMemo(
    () => new Set(nodes.filter((n) => n.selected).map((n) => n.id)),
    [nodes],
  );

  // ---- focus tools: spotlight a node's connections, one edge, or one flow color ----
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [flowColor, setFlowColor] = useState<string | null>(null);

  const flowColors = useMemo(() => {
    const list: string[] = [];
    for (const e of edges) {
      const c = e.style?.stroke as string | undefined;
      if (c && !list.includes(c)) list.push(c);
    }
    return list;
  }, [edges]);

  // regeneration can drop the selected flow color — don't leave everything dimmed
  useEffect(() => {
    if (flowColor && !flowColors.includes(flowColor)) setFlowColor(null);
  }, [flowColor, flowColors]);

  const displayEdges = useMemo(() => {
    const nodeFocus = selectedIds.size > 0;
    if (!nodeFocus && !flowColor && !selectedEdgeId) return edgesWithHandlers;
    return edgesWithHandlers.map((e) => {
      const stroke = (e.style?.stroke as string) ?? "#1A1A1A";
      let keep = true;
      if (flowColor) keep = stroke === flowColor;
      if (nodeFocus) keep = keep && (selectedIds.has(e.source) || selectedIds.has(e.target));
      if (selectedEdgeId) keep = e.id === selectedEdgeId;
      if (keep) {
        return { ...e, style: { ...e.style, strokeWidth: 2, strokeOpacity: 1 } };
      }
      const faded = fade(stroke);
      return {
        ...e,
        style: { ...e.style, stroke: faded.color, strokeOpacity: faded.opacity ?? 1 },
        data: { ...e.data, dimmed: true },
        markerEnd:
          typeof e.markerEnd === "object" ? { ...e.markerEnd, color: faded.color } : e.markerEnd,
        markerStart:
          typeof e.markerStart === "object" ? { ...e.markerStart, color: faded.color } : e.markerStart,
      };
    });
  }, [edgesWithHandlers, selectedIds, flowColor, selectedEdgeId]);

  const onAlign = useCallback(
    (op: AlignOp) => {
      const { nodes: next, moved } = alignNodes(nodes, selectedIds, op);
      if (moved.length === 0) return;
      onNodesChange(() => next);
      invalidateRoutes(moved);
    },
    [nodes, onNodesChange, selectedIds, invalidateRoutes],
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={displayEdges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={handleNodesChange}
      onEdgesChange={handleEdgesChange}
      onConnect={handleConnect}
      onNodeClick={handleNodeClick}
      onNodeDragStop={handleNodeDragStop}
      onEdgeClick={handleEdgeClick}
      onNodeDoubleClick={handleNodeDoubleClick}
      onEdgeDoubleClick={handleEdgeDoubleClick}
      onPaneClick={() => {
        setSelectedEdgeId(null);
        setIconMenu(null);
        setRename(null);
        setPaneMenu(null);
      }}
      onNodeContextMenu={handleNodeContextMenu}
      onEdgeContextMenu={handleEdgeContextMenu}
      onPaneContextMenu={handlePaneContextMenu}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      }}
      onDrop={handleDrop}
      nodesDraggable={!locked}
      nodesConnectable={!locked}
      deleteKeyCode={locked ? null : ["Backspace", "Delete"]}
      zoomOnDoubleClick={false}
      fitView
      fitViewOptions={{ padding: 0.15, maxZoom: 1.25 }}
      minZoom={0.1}
      snapToGrid
      snapGrid={[8, 8]}
      multiSelectionKeyCode="Shift"
      selectionKeyCode="Shift"
      proOptions={{ hideAttribution: true }}
      className="bg-background"
    >
      <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
      <Controls showInteractive={false} />
      <MiniMap
        pannable
        zoomable
        className="!hidden md:!block"
        nodeColor={resolvedTheme === "dark" ? "#3f3f46" : "#d4d4d8"}
        maskColor={resolvedTheme === "dark" ? "rgba(11,11,13,0.65)" : "rgba(244,244,245,0.6)"}
      />
      <Panel position="top-right">
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant={locked ? "default" : "outline"}
                  size="sm"
                  aria-label={locked ? "Unlock layout" : "Lock layout"}
                  aria-pressed={locked}
                  onClick={toggleLock}
                >
                  {locked ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4" />}
                  {locked ? "Locked" : "Lock"}
                </Button>
              }
            />
            <TooltipContent>
              {locked
                ? "Unlock the layout (L) — allow moving, connecting and deleting"
                : "Lock the layout (L) — pan without accidentally moving anything"}
            </TooltipContent>
          </Tooltip>
          <ExportButton />
        </div>
      </Panel>
      {flowColors.length >= 2 && (
        <Panel position="top-left">
          <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1.5 shadow-sm">
            <span className="px-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Flows
            </span>
            <button
              type="button"
              aria-pressed={flowColor === null}
              onClick={() => setFlowColor(null)}
              className={
                flowColor === null
                  ? "rounded-md bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground"
                  : "rounded-md px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-accent"
              }
            >
              All
            </button>
            {flowColors.map((c) => {
              const label = `Show only the ${FLOW_COLOR_NAMES[c.toUpperCase()] ?? c} flow`;
              return (
                <button
                  key={c}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={flowColor === c}
                  onClick={() => setFlowColor((cur) => (cur === c ? null : c))}
                  className={
                    flowColor === c
                      ? "rounded-md bg-accent p-1 ring-1 ring-ring"
                      : "rounded-md p-1 hover:bg-accent"
                  }
                >
                  <span className="block h-3.5 w-3.5 rounded-full" style={{ backgroundColor: c }} />
                </button>
              );
            })}
          </div>
        </Panel>
      )}
      {selectedIds.size >= 2 && !locked && (
        <Panel position="bottom-center">
          <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-1 shadow-md">
            {ALIGN_BUTTONS.map(({ op, icon: Icon, title }) => (
              <Tooltip key={op}>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={title}
                      onClick={() => onAlign(op)}
                    >
                      <Icon className="h-4 w-4" />
                    </Button>
                  }
                />
                <TooltipContent>{title}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        </Panel>
      )}
      <AutoFit trigger={fitTrigger} />
      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="max-w-sm rounded-xl border border-dashed border-border bg-card/60 px-6 py-5 text-center">
            <p className="text-sm font-semibold text-foreground">Blank canvas</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Describe your architecture in the Builder and hit{" "}
              <span className="font-medium text-foreground">Generate</span>, load an example from
              the dropdown, or drag icons here from the Icons tab and connect them by hand.
            </p>
          </div>
        </div>
      )}
      {paneMenu && (
        <div
          role="menu"
          aria-label="Canvas menu"
          className="fixed z-50 w-56 rounded-lg border border-border bg-popover p-1 shadow-lg"
          style={{
            left: Math.min(paneMenu.x, typeof window !== "undefined" ? window.innerWidth - 236 : paneMenu.x),
            top: Math.min(paneMenu.y, typeof window !== "undefined" ? window.innerHeight - 100 : paneMenu.y),
          }}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "Escape") setPaneMenu(null);
          }}
        >
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={() => {
              setPaneMenu(null);
              toggleLock();
            }}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
          >
            {locked ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            {locked ? "Unlock layout" : "Lock layout"}
            <kbd className="ml-auto rounded bg-muted px-1 font-mono text-[10px] text-muted-foreground">L</kbd>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setPaneMenu(null);
              fitView({ padding: 0.15, maxZoom: 1.25, duration: 300 });
            }}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
          >
            <Maximize className="h-3.5 w-3.5" />
            Fit view
          </button>
        </div>
      )}
      {rename && (
        <div
          role="dialog"
          aria-label={rename.kind === "node" ? "Rename node" : "Edit arrow label"}
          className="fixed z-50 w-60 rounded-lg border border-border bg-popover p-2 shadow-lg"
          style={{
            left: Math.min(rename.x, typeof window !== "undefined" ? window.innerWidth - 260 : rename.x),
            top: Math.min(rename.y, typeof window !== "undefined" ? window.innerHeight - 96 : rename.y),
          }}
        >
          <p className="pb-1.5 text-[11px] font-medium text-muted-foreground">
            {rename.kind === "node" ? "Rename" : "Arrow label — empty removes it"}
          </p>
          <Input
            autoFocus
            value={rename.value}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) =>
              setRename((cur) => (cur ? { ...cur, value: e.target.value } : cur))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") setRename(null);
            }}
            onBlur={commitRename}
            className="h-8 text-xs"
          />
        </div>
      )}
      {iconMenu && (
        <div
          role="dialog"
          aria-label="Change icon"
          className="fixed z-50 w-72 rounded-lg border border-border bg-popover p-2 shadow-lg"
          style={{
            left: Math.min(iconMenu.x, typeof window !== "undefined" ? window.innerWidth - 300 : iconMenu.x),
            top: Math.min(iconMenu.y, typeof window !== "undefined" ? window.innerHeight - 340 : iconMenu.y),
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <p className="px-1 pb-1.5 text-[11px] font-medium text-muted-foreground">Change icon</p>
          <Input
            autoFocus
            value={iconQuery}
            onChange={(e) => setIconQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setIconMenu(null);
            }}
            placeholder="Search icons…"
            className="mb-2 h-8 text-xs"
          />
          <div className="grid max-h-64 grid-cols-1 gap-0.5 overflow-y-auto">
            {iconResults.length === 0 && (
              <p className="px-1 py-2 text-xs text-muted-foreground">No matches.</p>
            )}
            {iconResults.map((entry) => (
              <button
                key={entry.icon}
                type="button"
                onClick={() => applyIcon(entry)}
                className="flex items-center gap-2 rounded-md px-2 py-1 text-left text-xs hover:bg-accent"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={themedIcon(entry.icon, resolvedTheme === "dark")}
                  alt=""
                  className="h-5 w-5 shrink-0"
                />
                <span className="truncate">{entry.label}</span>
                <span className="ml-auto shrink-0 text-[10px] uppercase text-muted-foreground">
                  {entry.provider}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </ReactFlow>
  );
}
