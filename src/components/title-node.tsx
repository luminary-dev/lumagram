"use client";

import { memo } from "react";
import type { NodeProps, Node } from "@xyflow/react";

export type TitleNodeType = Node<{ label: string }, "title">;

function TitleNodeComponent({ data }: NodeProps<TitleNodeType>) {
  return (
    <div className="whitespace-nowrap text-xl font-semibold tracking-tight text-foreground">
      {data.label}
    </div>
  );
}

export const TitleNode = memo(TitleNodeComponent);
