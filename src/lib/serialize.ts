import type { Node, Edge } from "@xyflow/react";
import { resolveService } from "./catalog";

/**
 * Serializes the current canvas back into the native diagram DSL, so
 * visually-built (or visually-edited) diagrams become editable text.
 */
export function serializeDiagram(nodes: Node[], edges: Edge[], defaultColor: string): string {
  const lines: string[] = [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const labelOf = (n: Node) => String((n.data as { label?: string })?.label ?? n.id);

  const title = nodes.find((n) => n.type === "title");
  if (title) {
    lines.push(`title ${labelOf(title)}`);
    lines.push("");
  }

  // Emit an [icon: …] attribute only when the label alone wouldn't resolve to it.
  const iconAttr = (n: Node): string => {
    const icon = (n.data as { icon?: string })?.icon;
    if (!icon) return "";
    if (resolveService(labelOf(n))?.icon === icon) return "";
    const base = icon.split("/").pop()?.replace(/\.svg$/, "");
    return base ? ` [icon: ${base}]` : "";
  };

  const children = new Map<string | undefined, Node[]>();
  for (const n of nodes) {
    if (n.type === "title") continue;
    const list = children.get(n.parentId) ?? [];
    list.push(n);
    children.set(n.parentId, list);
  }

  const emit = (parentId: string | undefined, indent: number) => {
    for (const n of children.get(parentId) ?? []) {
      const pad = "  ".repeat(indent);
      if (n.type === "group") {
        const kind = (n.data as { kind?: string })?.kind ?? "group";
        const prefix = kind !== "group" ? `${kind} ` : "";
        lines.push(`${pad}${prefix}${labelOf(n)}${iconAttr(n)} {`);
        emit(n.id, indent + 1);
        lines.push(`${pad}}`);
      } else {
        lines.push(`${pad}${labelOf(n)}${iconAttr(n)}`);
      }
    }
  };
  emit(undefined, 0);

  if (edges.length) lines.push("");
  for (const e of edges) {
    const s = byId.get(e.source);
    const t = byId.get(e.target);
    if (!s || !t) continue;
    let label = e.label == null ? undefined : String(e.label);
    if (label) {
      label = label.replace(/^\d+\s·\s/, ""); // strip step-number prefixes
      if (/^\d+$/.test(label)) label = undefined; // pure step numbers
    }
    const style = (e.style ?? {}) as { strokeDasharray?: string; stroke?: string };
    const connector = e.markerStart
      ? "<->"
      : style.strokeDasharray === "7 5"
        ? "-->"
        : style.strokeDasharray === "2 5"
          ? "..>"
          : "->";
    const color =
      style.stroke && style.stroke !== defaultColor && /^#[0-9a-fA-F]{6}$/.test(style.stroke)
        ? ` [${style.stroke}]`
        : "";
    lines.push(`${labelOf(s)} ${connector} ${labelOf(t)}${label ? ` : ${label}` : ""}${color}`);
  }

  return lines.join("\n");
}
