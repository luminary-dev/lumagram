import { resolveService, FALLBACK_ICON } from "./catalog";

export interface ParsedNode {
  id: string;
  label: string;
  icon: string;
  serviceLabel?: string;
  unknown: boolean;
  parent?: string;
  /** From an inline `color:` attribute — tints the label and box. */
  color?: string;
  /** 0-based line in the source text where this node first appears. */
  line: number;
}

export interface ParsedGroup {
  id: string;
  label: string;
  kind: string;
  parent?: string;
  icon?: string;
  line: number;
}

export interface ParsedEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  dashed: boolean;
  dotted: boolean;
  bidirectional: boolean;
  seq: number;
  /** Explicit [color] from the DSL; edges without one use the app's default. */
  color?: string;
  line: number;
}

export interface ParseResult {
  nodes: ParsedNode[];
  groups: ParsedGroup[];
  edges: ParsedEdge[];
  warnings: string[];
  /** Set when a Mermaid `flowchart LR` / `graph TD` header dictates direction. */
  direction?: "LR" | "TB";
  /** From an Eraser-style `title …` line. */
  title?: string;
}

const CONNECTOR = /\s*(<->|<>|-->|\.\.>|->|--|>)\s*/;
const MERMAID_HEADER = /^(flowchart|graph)\b\s*(LR|RL|TB|TD|BT)?\s*;?\s*$/i;
const MERMAID_CONN = /\s*(<-{1,3}>|-\.+->|={2,3}>|-{2,3}>|-{3}|~{3})\s*/;
const MERMAID_IGNORE = /^(%%|classDef\b|class\b|style\b|linkStyle\b|click\b|accTitle|accDescr|direction\b)/i;

/** Splits on commas that aren't inside `[...]` attribute blocks. */
const COMMA_SPLIT = /,(?![^[]*\])/;

/**
 * Extracts Eraser-style `[icon: x, color: y]` attributes from a token.
 * Plain `[red]` line-color suffixes (no colon) are left untouched.
 */
function parseAttrs(raw: string): { text: string; icon?: string; color?: string; label?: string } {
  let icon: string | undefined;
  let color: string | undefined;
  let label: string | undefined;
  const text = raw
    .replace(/\[([^\]]+)\]/g, (match, inner: string) => {
      if (!inner.includes(":")) return match;
      // split on commas outside quotes so `label: "a, b"` stays whole
      for (const kv of inner.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)) {
        const idx = kv.indexOf(":");
        if (idx === -1) continue;
        const key = kv.slice(0, idx).trim().toLowerCase();
        const value = kv.slice(idx + 1).trim().replace(/^"|"$/g, "");
        if (key === "icon") icon = value;
        if (key === "color") color = value;
        if (key === "label") label = value;
      }
      return "";
    })
    .trim();
  return { text, icon, color, label };
}

const resolveIcon = (name: string) =>
  resolveService(name.replace(/[-_]+/g, " ")) ?? resolveService(name);

const toColor = (c?: string): string | undefined =>
  c ? (c.startsWith("#") ? c : NAMED_COLORS[c.toLowerCase()]) : undefined;

const GROUP_KINDS = new Set([
  "group", "vpc", "subnet", "region", "az", "zone", "account", "cloud",
  "cluster", "sg", "security-group", "securitygroup", "container", "box",
]);

const NAMED_COLORS: Record<string, string> = {
  black: "#1A1A1A", red: "#DC2626", orange: "#EA580C", amber: "#D97706",
  yellow: "#CA8A04", green: "#16A34A", teal: "#0D9488", cyan: "#0891B2",
  blue: "#2563EB", indigo: "#4F46E5", violet: "#7C3AED", purple: "#9333EA",
  pink: "#DB2777", gray: "#64748B", grey: "#64748B",
};

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/**
 * Diagram DSL, one statement per line:
 *
 *   User -> CloudFront -> ALB -> EC2          chains create one edge per hop
 *   EC2 --> CloudWatch : metrics              `-->` dashed, `: text` edge label
 *   Lambda <-> DynamoDB                       bidirectional
 *   A -> B [red] / [#ff8800]                  explicit arrow color
 *   Checkout API (lambda)                     custom label + service type
 *   vpc Production {  ...  }                  group block (vpc/subnet/region/az/
 *                                             account/cloud/cluster/sg/group)
 *   # comment                                 ignored
 *
 * Edges are numbered in the order written. Arrows use the app's default color
 * (black unless changed) except where a line sets [color] explicitly.
 */
export function parseDiagram(input: string): ParseResult {
  const nodes = new Map<string, ParsedNode>();
  const groups = new Map<string, ParsedGroup>();
  const edges: ParsedEdge[] = [];
  const warnings: string[] = [];
  const seenEdges = new Set<string>();
  const groupStack: string[] = [];
  let seq = 0;
  let lineNo = -1;
  let mermaidMode = false;
  let direction: "LR" | "TB" | undefined;
  let title: string | undefined;

  const currentParent = () => groupStack[groupStack.length - 1];

  const pushEdge = (
    source: { id: string },
    target: { id: string },
    opts: { label?: string; dashed?: boolean; dotted?: boolean; bidirectional?: boolean; color?: string },
  ) => {
    const key = `${source.id}|${opts.dashed}|${opts.dotted}|${opts.bidirectional}|${target.id}|${opts.label ?? ""}`;
    if (seenEdges.has(key)) return;
    seenEdges.add(key);
    seq += 1;
    edges.push({
      id: `e-${seq}-${source.id}-${target.id}`,
      source: source.id,
      target: target.id,
      label: opts.label,
      dashed: !!opts.dashed,
      dotted: !!opts.dotted,
      bidirectional: !!opts.bidirectional,
      seq,
      color: opts.color,
      line: lineNo,
    });
  };

  // Mermaid node token: `id[Label]`, `id(Label)`, `id((Label))`, `id{Label}`, or bare `id`
  const mermaidNode = (tokenRaw: string): ParsedNode | ParsedGroup | null => {
    const token = tokenRaw.trim().replace(/[;,]+$/, "");
    if (!token) return null;
    const m = token.match(
      /^([\w.-]+)\s*(?:(\[\[|\[\(|\(\(|\(\[|\{\{|\[|\(|\{|>)([\s\S]*?)(\]\]|\)\]|\)\)|\]\)|\}\}|\]|\)|\})?)?\s*$/,
    );
    if (!m) return null;
    const id = slug(m[1]);
    if (!id) return null;
    const existing = nodes.get(id);
    const label = (m[3] ?? "").replace(/<br\s*\/?>/gi, " ").replace(/"/g, "").trim() || m[1];
    if (existing) {
      // a later shaped mention upgrades a bare-id placeholder's label
      if (existing.label === m[1] && label !== m[1]) {
        existing.label = label;
        const svc = resolveService(label);
        if (svc) Object.assign(existing, { icon: svc.icon, serviceLabel: svc.label, unknown: false });
      }
      return existing;
    }
    const svc = resolveService(label);
    if (!svc) warnings.push(`Unknown service "${label}" — using a generic icon.`);
    const node: ParsedNode = {
      id,
      label,
      icon: svc?.icon ?? FALLBACK_ICON,
      serviceLabel: svc?.label,
      unknown: !svc,
      parent: currentParent(),
      line: lineNo,
    };
    nodes.set(id, node);
    return node;
  };

  const getNode = (raw: string): ParsedNode | ParsedGroup | null => {
    const { text, icon: iconAttr, color: colorAttr, label: labelAttr } = parseAttrs(raw.trim());
    if (!text) return null;

    // Group referenced as an edge endpoint (match by label or id)
    const gid = `g-${slug(text)}`;
    if (groups.has(gid)) return groups.get(gid)!;
    for (const g of groups.values()) {
      if (g.label.toLowerCase() === text.toLowerCase()) return g;
    }

    const id = slug(text);
    const existing = nodes.get(id);
    if (existing) return existing;

    // Resolution order: explicit [icon: x] attr → "Label (service)" parens →
    // the whole text. Parens that don't resolve stay part of the label
    // ("Runner (main.py + boto3)").
    let label = text;
    let svc = iconAttr ? resolveIcon(iconAttr) : undefined;
    if (!svc) {
      const m = text.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      if (m) {
        const inner = resolveService(m[2].trim());
        if (inner) {
          svc = inner;
          label = m[1].trim() || m[2].trim();
        }
      }
    }
    if (!svc) svc = resolveService(text);
    if (!svc) warnings.push(`Unknown service "${iconAttr ?? text}" — using a generic icon.`);

    const node: ParsedNode = {
      id,
      label: labelAttr ?? label,
      icon: svc?.icon ?? FALLBACK_ICON,
      serviceLabel: svc?.label,
      unknown: !svc,
      parent: currentParent(),
      color: toColor(colorAttr),
      line: lineNo,
    };
    nodes.set(id, node);
    return node;
  };

  for (const rawLine of input.split("\n")) {
    lineNo += 1;
    let line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("//")) continue;

    // ---- Eraser-style title directive ----
    const titleMatch = line.match(/^title\s+(.+)$/i);
    if (titleMatch && !mermaidMode) {
      title = titleMatch[1].trim().replace(/^"|"$/g, "");
      continue;
    }

    // ---- Mermaid flowchart dialect ----
    const header = line.match(MERMAID_HEADER);
    if (header) {
      mermaidMode = true;
      const dir = (header[2] ?? "").toUpperCase();
      direction = dir === "TB" || dir === "TD" || dir === "BT" ? "TB" : "LR";
      continue;
    }
    if (mermaidMode) {
      if (MERMAID_IGNORE.test(line)) continue;
      const sub = line.match(/^subgraph\s+(.+)$/i);
      if (sub) {
        const raw = sub[1].trim();
        const titled = raw.match(/^[\w.-]+\s*\[(.+)\]$/);
        const label = (titled ? titled[1] : raw).replace(/"/g, "").trim();
        const id = `g-${slug(label)}`;
        if (!groups.has(id)) {
          groups.set(id, { id, label, kind: "group", parent: currentParent(), line: lineNo });
        }
        groupStack.push(id);
        continue;
      }
      if (/^end;?$/i.test(line)) {
        if (groupStack.length) groupStack.pop();
        continue;
      }
      let mLabel: string | undefined;
      const body = line.replace(/\|([^|]*)\|/g, (_, l: string) => {
        mLabel = mLabel ?? l.replace(/"/g, "").trim();
        return " ";
      });
      const mParts = body.split(MERMAID_CONN);
      if (mParts.length === 1) {
        const n = mermaidNode(mParts[0]);
        // listing an existing node inside `subgraph … end` moves it into the group
        if (n && nodes.has(n.id) && currentParent()) {
          (n as ParsedNode).parent = currentParent();
        }
        continue;
      }
      for (let i = 0; i + 2 < mParts.length; i += 2) {
        const conn = mParts[i + 1];
        if (!conn) continue;
        const sources = mParts[i].split("&").map(mermaidNode).filter((n) => n !== null);
        const targets = mParts[i + 2].split("&").map(mermaidNode).filter((n) => n !== null);
        for (const s of sources) {
          for (const t of targets) {
            pushEdge(s, t, {
              label: mLabel,
              dotted: conn.includes("."),
              bidirectional: conn.startsWith("<"),
            });
          }
        }
      }
      continue;
    }

    // ---- group close ----
    if (line === "}") {
      if (groupStack.length === 0) warnings.push("Unmatched `}` ignored.");
      else groupStack.pop();
      continue;
    }

    // ---- group open: "<kind> <label> {", "<label> (kind) {", "<label> [icon: x] {" ----
    if (line.endsWith("{")) {
      const { text: head, icon: iconAttr, label: labelAttr } = parseAttrs(line.slice(0, -1).trim());
      let kind = "group";
      let label = head;
      const paren = head.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      if (paren && GROUP_KINDS.has(paren[2].trim().toLowerCase())) {
        kind = paren[2].trim().toLowerCase();
        label = paren[1].trim() || kind;
      } else {
        const first = head.split(/\s+/)[0]?.toLowerCase();
        if (GROUP_KINDS.has(first)) {
          kind = first;
          label = head.slice(first.length).trim() || kind;
        }
      }
      if (kind === "securitygroup" || kind === "sg") kind = "security-group";
      if (kind === "zone") kind = "az";
      const id = `g-${slug(label)}`;
      if (!groups.has(id)) {
        groups.set(id, {
          id,
          label: labelAttr ?? label,
          kind,
          parent: currentParent(),
          icon: iconAttr ? resolveIcon(iconAttr)?.icon : undefined,
          line: lineNo,
        });
      }
      groupStack.push(id);
      continue;
    }

    // ---- explicit color suffix: [red] or [#ff8800] ----
    let explicitColor: string | undefined;
    const colorMatch = line.match(/\[([#a-zA-Z0-9]+)\]\s*$/);
    if (colorMatch) {
      const c = colorMatch[1].toLowerCase();
      explicitColor = c.startsWith("#") ? colorMatch[1] : NAMED_COLORS[c];
      if (!explicitColor) warnings.push(`Unknown color "${colorMatch[1]}" — using the default arrow color.`);
      line = line.slice(0, colorMatch.index).trim();
    }

    // ---- edge label ----
    let label: string | undefined;
    let body = line;
    const colon = line.indexOf(":");
    if (colon !== -1 && CONNECTOR.test(line.slice(0, colon))) {
      label = line.slice(colon + 1).trim() || undefined;
      body = line.slice(0, colon).trim();
    }
    // Eraser-style `[color: Red]` at the end of a labeled connection
    if (label) {
      const attrs = parseAttrs(label);
      label = attrs.text || undefined;
      if (attrs.color) explicitColor = toColor(attrs.color) ?? explicitColor;
    }

    const parts = body.split(CONNECTOR);
    if (parts.length === 1) {
      getNode(parts[0]);
      continue;
    }

    for (let i = 0; i + 2 < parts.length; i += 2) {
      const connector = parts[i + 1];
      if (!connector) continue;
      // comma lists fan out: "A > B, C, D" connects A to each of B, C, D
      const sources = parts[i].split(COMMA_SPLIT).map(getNode).filter((n) => n !== null);
      const targets = parts[i + 2].split(COMMA_SPLIT).map(getNode).filter((n) => n !== null);
      for (const source of sources) {
        for (const target of targets) {
          pushEdge(source, target, {
            label,
            dashed: connector === "-->",
            dotted: connector === "..>",
            bidirectional: connector === "<->" || connector === "<>",
            color: explicitColor,
          });
        }
      }
    }
  }

  if (groupStack.length > 0 && !mermaidMode) warnings.push("Unclosed group block — missing `}`.");

  return { nodes: [...nodes.values()], groups: [...groups.values()], edges, warnings, direction, title };
}
