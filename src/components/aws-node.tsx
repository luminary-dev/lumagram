"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { useTheme } from "next-themes";
import { themedIcon } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export type AwsNodeData = {
  label: string;
  icon: string;
  serviceLabel?: string;
  unknown?: boolean;
  /** Click a node to toggle its box; boxed nodes anchor arrows at the box edge. */
  boxed?: boolean;
  /** Accent from a `color:` attribute — tints label and box border. */
  color?: string;
  /** Global box color from the Boxes selector (per-node `color:` wins). */
  boxColor?: string;
  /** Connection counts from assignHandles — one handle per edge. */
  inCount?: number;
  outCount?: number;
};

export type AwsNodeType = Node<AwsNodeData, "aws">;

// Node is 176px wide (w-44); the 44px icon centers at x=88, edges at x=66/110.
// Unboxed handles hug the icon so arrows touch it; boxed handles sit on the box.
const ICON_CENTER_Y = 31;
const ICON_EDGE_INSET = 60;

/** Vertical offsets that fan n connections around the icon's center. */
function fanOffsets(n: number): number[] {
  if (n <= 1) return [0];
  const span = Math.min(84, 12 * (n - 1));
  return Array.from({ length: n }, (_, i) => -span / 2 + (i * span) / (n - 1));
}

/** AWS service/category icons ship their own colored tile; everything else
 *  (AWS resource line-art, Azure/GCP/dev/brand logos) gets a neutral plate so
 *  all nodes share a consistent silhouette. */
const hasOwnTile = (icon: string) => /\/aws\/(service|category)\//.test(icon);

function AwsNodeComponent({ data, selected }: NodeProps<AwsNodeType>) {
  const { resolvedTheme } = useTheme();
  const icon = themedIcon(data.icon, resolvedTheme === "dark");
  const tiled = hasOwnTile(data.icon);
  const boxed = !!data.boxed;
  const handleClass = "!h-1.5 !w-1.5 !border-none !bg-muted-foreground/50";
  const inCount = Math.max(1, data.inCount ?? 1);
  const outCount = Math.max(1, data.outCount ?? 1);
  const inOffsets = fanOffsets(inCount);
  const outOffsets = fanOffsets(outCount);

  return (
    <div
      className={cn(
        "flex min-h-24 w-44 flex-col items-center gap-1.5 rounded-lg px-3 pt-2 pb-2",
        boxed && "border border-foreground/60 bg-card shadow-sm",
        selected && "ring-2 ring-ring/60",
      )}
      style={boxed && (data.color ?? data.boxColor) ? { borderColor: data.color ?? data.boxColor } : undefined}
    >
      {inOffsets.map((dy, i) => (
        <Handle
          key={`t${i}`}
          id={`t${i}`}
          type="target"
          position={Position.Left}
          className={handleClass}
          style={
            boxed
              ? { top: `calc(50% + ${dy}px)` }
              : { left: ICON_EDGE_INSET, top: ICON_CENTER_Y + dy }
          }
        />
      ))}
      {/* html-to-image needs a plain <img>; next/image lazy-loads and can miss the export snapshot */}
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center",
          !tiled && "rounded-[10px] border border-border bg-muted p-[6px]",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={icon}
          alt={data.serviceLabel ?? data.label}
          className={tiled ? "h-11 w-11" : "h-full w-full object-contain"}
          draggable={false}
        />
      </span>
      <div className={cn("w-full rounded-md text-center", !boxed && "bg-background/85 px-1")}>
        <p
          className="line-clamp-2 break-words text-xs font-medium leading-tight text-foreground"
          style={data.color ? { color: data.color } : undefined}
        >
          {data.label}
        </p>
        {data.serviceLabel && data.serviceLabel.toLowerCase() !== data.label.toLowerCase() && (
          <p className="line-clamp-2 break-words text-[10px] leading-tight text-muted-foreground">
            {data.serviceLabel}
          </p>
        )}
      </div>
      {outOffsets.map((dy, i) => (
        <Handle
          key={`s${i}`}
          id={`s${i}`}
          type="source"
          position={Position.Right}
          className={handleClass}
          style={
            boxed
              ? { top: `calc(50% + ${dy}px)` }
              : { right: ICON_EDGE_INSET, top: ICON_CENTER_Y + dy }
          }
        />
      ))}
    </div>
  );
}

export const AwsNode = memo(AwsNodeComponent);
