import type { Node, Edge } from "@xyflow/react";
import { resolveService } from "./catalog";
import { GROUP_KINDS } from "./parser";

export interface SerializeOptions {
  defaultColor: string;
  /** Global line style ("solid" | "dashed" | "dotted") — edges matching it serialize as plain `->`. */
  lineStyle?: string;
  /** When step numbers are on, pure-number labels are generated and must be stripped. */
  showNumbers?: boolean;
}

export interface SerializedDiagram {
  text: string;
  /** node/edge id → 0-based line index in `text`, for click-to-code highlighting. */
  lines: Map<string, number>;
}

const NAMED_BY_HEX: Record<string, string> = {
  "#1A1A1A": "black", "#DC2626": "red", "#EA580C": "orange", "#D97706": "amber",
  "#CA8A04": "yellow", "#16A34A": "green", "#0D9488": "teal", "#0891B2": "cyan",
  "#2563EB": "blue", "#4F46E5": "indigo", "#7C3AED": "violet", "#9333EA": "purple",
  "#DB2777": "pink", "#64748B": "gray",
};

/** Characters/tokens that would re-parse as syntax if left in a bare label
    (any `>` covers every arrow form; `--` and `<-` are connectors on their own). */
const UNSAFE_LABEL = /[:,[\]{}>]|--|<-/;

/**
 * Serializes the current canvas back into the native diagram DSL, so
 * visually-built (or visually-edited) diagrams become editable text.
 * Returns the text plus an id → line map so callers can keep the
 * click-to-code feature accurate after a rewrite.
 */
export function serializeDiagram(
  nodes: Node[],
  edges: Edge[],
  opts: SerializeOptions,
): SerializedDiagram {
  const lines: string[] = [];
  const lineOf = new Map<string, number>();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const labelOf = (n: Node) => String((n.data as { label?: string })?.label ?? n.id);

  const slug = (text: string) => {
    const s = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/(^-|-$)/g, "");
    return s || `n-${Math.abs([...text].reduce((h, c) => (h * 33) ^ c.charCodeAt(0), 5381)).toString(36)}`;
  };

  // The token used to reference a node in edge lines. Bare labels only work
  // when they contain no DSL syntax and don't collide with another node;
  // otherwise the node is defined via an [icon:, label:"…"] attribute line
  // and referenced by a parser-stable slug id.
  const refOf = new Map<string, string>();
  const usedRefs = new Map<string, string>(); // slug(ref) → node id owning it
  const needsAttrForm = new Set<string>();
  for (const n of nodes) {
    if (n.type === "title") continue;
    const label = labelOf(n);
    const unsafe = UNSAFE_LABEL.test(label) || /^title\s/i.test(label);
    const key = slug(label);
    const owner = usedRefs.get(key);
    if (unsafe || (owner !== undefined && owner !== n.id)) {
      // collision or unsafe: reference by a unique slug id instead
      let id = key;
      let i = 2;
      while (usedRefs.has(id) && usedRefs.get(id) !== n.id) id = `${key}-${i++}`;
      usedRefs.set(id, n.id);
      refOf.set(n.id, id);
      needsAttrForm.add(n.id);
    } else {
      usedRefs.set(key, n.id);
      refOf.set(n.id, label);
    }
  }

  const title = nodes.find((n) => n.type === "title");
  if (title) {
    lineOf.set(title.id, lines.length);
    lines.push(`title ${labelOf(title)}`);
    lines.push("");
  }

  // Emit [icon: …] only when the reference alone wouldn't resolve to it.
  // Prefer the short basename; fall back to the graphics-relative path when
  // the basename doesn't round-trip to the same file.
  const iconRef = (n: Node, ref: string): string | undefined => {
    const icon = (n.data as { icon?: string })?.icon;
    if (!icon) return undefined;
    if (!needsAttrForm.has(n.id) && resolveService(ref)?.icon === icon) return undefined;
    const base = icon.split("/").pop()?.replace(/\.svg$/, "");
    if (!base) return undefined;
    const resolved = resolveService(base.replace(/[-_]+/g, " ")) ?? resolveService(base);
    if (resolved?.icon === icon) return base;
    return icon.replace(/^\/graphics\//, "").replace(/\.svg$/, "");
  };

  const attrsFor = (n: Node): string => {
    const ref = refOf.get(n.id) ?? labelOf(n);
    const parts: string[] = [];
    const icon = iconRef(n, ref);
    if (icon) parts.push(`icon: ${icon}`);
    if (needsAttrForm.has(n.id)) {
      // `]` cannot be escaped inside an attribute block — drop it from the label
      parts.push(`label: "${labelOf(n).replace(/[\]"]/g, "")}"`);
    }
    const color = (n.data as { color?: string })?.color;
    if (color) parts.push(`color: ${NAMED_BY_HEX[color] ?? color}`);
    return parts.length ? ` [${parts.join(", ")}]` : "";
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
        const label = labelOf(n);
        // an unprefixed label whose first word is a group kind would re-parse
        // with that word as the kind — always disambiguate with a prefix
        const firstWord = label.split(/\s+/)[0]?.toLowerCase() ?? "";
        const prefix = kind !== "group" || GROUP_KINDS.has(firstWord) ? `${kind} ` : "";
        lineOf.set(n.id, lines.length);
        lines.push(`${pad}${prefix}${label}${attrsFor(n)} {`);
        emit(n.id, indent + 1);
        lines.push(`${pad}}`);
      } else {
        lineOf.set(n.id, lines.length);
        lines.push(`${pad}${refOf.get(n.id) ?? labelOf(n)}${attrsFor(n)}`);
      }
    }
  };
  emit(undefined, 0);

  const globalDash =
    opts.lineStyle === "dashed" ? "7 5" : opts.lineStyle === "dotted" ? "2 5" : undefined;

  if (edges.length) lines.push("");
  for (const e of edges) {
    const s = byId.get(e.source);
    const t = byId.get(e.target);
    if (!s || !t) continue;
    let label = e.label == null ? undefined : String(e.label);
    if (label && opts.showNumbers) {
      label = label.replace(/^\d+\s·\s/, ""); // strip step-number prefixes
      if (/^\d+$/.test(label)) label = undefined; // pure step numbers
    }
    const style = (e.style ?? {}) as { strokeDasharray?: string; stroke?: string };
    const data = (e.data ?? {}) as { explicitDash?: string };
    const dash = data.explicitDash ?? (style.strokeDasharray === globalDash ? undefined : style.strokeDasharray === "7 5" ? "dashed" : style.strokeDasharray === "2 5" ? "dotted" : undefined);
    const connector = e.markerStart
      ? dash === "dashed"
        ? "<-->"
        : "<->"
      : dash === "dashed"
        ? "-->"
        : dash === "dotted"
          ? "..>"
          : "->";
    const color =
      style.stroke && style.stroke !== opts.defaultColor && /^#[0-9a-fA-F]{6}$/.test(style.stroke)
        ? ` [${NAMED_BY_HEX[style.stroke] ?? style.stroke}]`
        : "";
    const safeLabel = label ? label.replace(/[[\]]/g, "") : undefined;
    lineOf.set(e.id, lines.length);
    lines.push(
      `${refOf.get(s.id) ?? labelOf(s)} ${connector} ${refOf.get(t.id) ?? labelOf(t)}${safeLabel ? ` : ${safeLabel}` : ""}${color}`,
    );
  }

  return { text: lines.join("\n"), lines: lineOf };
}
