"use client";

import { useRef } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  useReactFlow,
  type EdgeProps,
  type Position,
} from "@xyflow/react";

export type LabelPos = { x: number; y: number };

interface SegmentOpts {
  borderRadius: number;
  offset: number;
}

/** Point halfway along a polyline (by arc length) — labels sit ON the line. */
function midpointAlong(pts: LabelPos[]): LabelPos {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  let half = total / 2;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (half <= seg && seg > 0) {
      const t = half / seg;
      return {
        x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t,
        y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t,
      };
    }
    half -= seg;
  }
  return pts[pts.length - 1];
}

/** Polyline through ELK's route points with rounded corners. */
function roundedPolyline(pts: LabelPos[], radius = 9): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const p = pts[i];
    const next = pts[i + 1];
    const d1 = Math.hypot(p.x - prev.x, p.y - prev.y);
    const d2 = Math.hypot(next.x - p.x, next.y - p.y);
    if (d1 < 0.01 || d2 < 0.01) continue;
    const r1 = Math.min(radius, d1 / 2);
    const r2 = Math.min(radius, d2 / 2);
    const a = { x: p.x - ((p.x - prev.x) / d1) * r1, y: p.y - ((p.y - prev.y) / d1) * r1 };
    const b = { x: p.x + ((next.x - p.x) / d2) * r2, y: p.y + ((next.y - p.y) / d2) * r2 };
    d += ` L ${a.x} ${a.y} Q ${p.x} ${p.y} ${b.x} ${b.y}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

function segment(
  variant: string,
  sx: number,
  sy: number,
  sp: Position,
  tx: number,
  ty: number,
  tp: Position,
  opts: SegmentOpts,
): { path: string; lx: number; ly: number } {
  if (variant === "straight") {
    const [path, lx, ly] = getStraightPath({ sourceX: sx, sourceY: sy, targetX: tx, targetY: ty });
    return { path, lx, ly };
  }
  if (variant === "default") {
    const [path, lx, ly] = getBezierPath({
      sourceX: sx, sourceY: sy, sourcePosition: sp,
      targetX: tx, targetY: ty, targetPosition: tp,
    });
    return { path, lx, ly };
  }
  const [path, lx, ly] = getSmoothStepPath({
    sourceX: sx, sourceY: sy, sourcePosition: sp,
    targetX: tx, targetY: ty, targetPosition: tp,
    borderRadius: variant === "step" ? 0 : opts.borderRadius,
    offset: opts.offset,
  });
  return { path, lx, ly };
}

/**
 * Edge whose label is draggable; the arrow re-routes through the label's
 * position (it becomes a waypoint). Double-click the label to reset.
 */
export function EditableEdge(props: EdgeProps) {
  const {
    id, sourceX, sourceY, targetX, targetY,
    sourcePosition, targetPosition,
    style, markerEnd, markerStart, label, data,
  } = props;
  const { screenToFlowPosition } = useReactFlow();
  const dragging = useRef(false);

  const variant = (data?.variant as string) ?? "smoothstep";
  const opts: SegmentOpts = { borderRadius: 14, offset: (data?.offset as number) ?? 24 };
  const waypoint = data?.labelPos as LabelPos | undefined;
  const onLabelMove = data?.onLabelMove as ((edgeId: string, pos: LabelPos | null) => void) | undefined;

  const routePoints = data?.points as LabelPos[] | undefined;

  // One label standard everywhere: the chip sits centered ON the line, at the
  // halfway point of whatever path the edge takes (drag it to override).
  let paths: string[];
  let lx: number;
  let ly: number;
  if (waypoint) {
    const s1 = segment(variant, sourceX, sourceY, sourcePosition, waypoint.x, waypoint.y, targetPosition, opts);
    const s2 = segment(variant, waypoint.x, waypoint.y, sourcePosition, targetX, targetY, targetPosition, opts);
    paths = [s1.path, s2.path];
    lx = waypoint.x;
    ly = waypoint.y;
  } else if (routePoints && routePoints.length >= 2) {
    // collision-aware route computed by ELK (straightened where possible)
    paths = [roundedPolyline(routePoints)];
    const mid = midpointAlong(routePoints);
    lx = mid.x;
    ly = mid.y;
  } else {
    const s = segment(variant, sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, opts);
    paths = [s.path];
    lx = s.lx;
    ly = s.ly;
  }

  const color = (style?.stroke as string) ?? "#1A1A1A";
  const hasLabel = label !== undefined && label !== null && label !== "";

  return (
    <>
      {paths.length === 2 ? (
        <>
          <BaseEdge id={id} path={paths[0]} style={style} markerStart={markerStart} />
          <BaseEdge path={paths[1]} style={style} markerEnd={markerEnd} />
        </>
      ) : (
        <BaseEdge id={id} path={paths[0]} style={style} markerEnd={markerEnd} markerStart={markerStart} />
      )}
      {hasLabel && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan absolute rounded-md px-1.5 py-0.5 text-[11px] font-medium select-none"
            style={{
              transform: `translate(-50%, -50%) translate(${lx}px, ${ly}px)`,
              color,
              backgroundColor: "color-mix(in srgb, var(--background) 92%, transparent)",
              cursor: onLabelMove ? "move" : "default",
              pointerEvents: data?.dimmed ? "none" : "all",
              opacity: data?.dimmed ? 0.12 : 1,
            }}
            title="Drag to reroute the arrow — double-click to reset"
            onPointerDown={(e) => {
              if (!onLabelMove) return;
              e.stopPropagation();
              dragging.current = true;
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragging.current || !onLabelMove) return;
              if (e.buttons === 0) {
                // drag ended without a pointerup (e.g. released outside the window)
                dragging.current = false;
                return;
              }
              onLabelMove(id, screenToFlowPosition({ x: e.clientX, y: e.clientY }));
            }}
            onPointerUp={(e) => {
              dragging.current = false;
              (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
            }}
            onPointerCancel={() => {
              dragging.current = false;
            }}
            onLostPointerCapture={() => {
              dragging.current = false;
            }}
            onDoubleClick={() => onLabelMove?.(id, null)}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
