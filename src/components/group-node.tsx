"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { useTheme } from "next-themes";
import { themedIcon } from "@/lib/catalog";

export type GroupNodeData = {
  label: string;
  kind: string;
  icon?: string;
  inCount?: number;
  outCount?: number;
};

export type GroupNodeType = Node<GroupNodeData, "group">;

const KIND_STYLES: Record<string, { color: string; fill: string; dashed: boolean }> = {
  cloud: { color: "#6B7280", fill: "#6B72800A", dashed: false },
  account: { color: "#C79A3B", fill: "#FBF6E633", dashed: false },
  region: { color: "#0972D3", fill: "#0972D306", dashed: true },
  az: { color: "#147EBA", fill: "#147EBA06", dashed: true },
  vpc: { color: "#8C4FFF", fill: "#8C4FFF08", dashed: false },
  subnet: { color: "#0D9488", fill: "#0D948808", dashed: false },
  "security-group": { color: "#DC2626", fill: "#DC262606", dashed: true },
  cluster: { color: "#2563EB", fill: "#2563EB08", dashed: false },
  group: { color: "#C79A3B", fill: "#FBF6E633", dashed: false },
  container: { color: "#2563EB", fill: "#2563EB08", dashed: false },
  box: { color: "#6B7280", fill: "#6B72800A", dashed: true },
};

function GroupNodeComponent({ data }: NodeProps<GroupNodeType>) {
  const { resolvedTheme } = useTheme();
  const style = KIND_STYLES[data.kind] ?? KIND_STYLES.group;
  const icon = data.icon ? themedIcon(data.icon, resolvedTheme === "dark") : undefined;
  return (
    <div
      className="h-full w-full rounded-lg"
      style={{
        border: `1.5px ${style.dashed ? "dashed" : "solid"} ${style.color}`,
        backgroundColor: style.fill,
      }}
    >
      {Array.from({ length: Math.max(1, data.inCount ?? 1) }, (_, i) => (
        <Handle
          key={`t${i}`}
          id={`t${i}`}
          type="target"
          position={Position.Left}
          className="!h-1.5 !w-1.5 !border-none !bg-muted-foreground/50"
          style={{ top: `${((i + 1) / (Math.max(1, data.inCount ?? 1) + 1)) * 100}%` }}
        />
      ))}
      <div className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-foreground/80">
        {icon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={icon} alt="" className="h-4 w-4" draggable={false} />
        )}
        {data.kind !== "group" && (
          <span
            className="rounded-sm px-1 py-0.5 text-[9px] font-semibold"
            style={{ backgroundColor: `${style.color}1F`, color: style.color }}
          >
            {data.kind}
          </span>
        )}
        {data.label}
      </div>
      {Array.from({ length: Math.max(1, data.outCount ?? 1) }, (_, i) => (
        <Handle
          key={`s${i}`}
          id={`s${i}`}
          type="source"
          position={Position.Right}
          className="!h-1.5 !w-1.5 !border-none !bg-muted-foreground/50"
          style={{ top: `${((i + 1) / (Math.max(1, data.outCount ?? 1) + 1)) * 100}%` }}
        />
      ))}
    </div>
  );
}

export const GroupNode = memo(GroupNodeComponent);
