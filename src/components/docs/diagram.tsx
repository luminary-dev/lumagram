import { resolveService, themedIcon, FALLBACK_ICON } from "@/lib/catalog";

/**
 * Static diagram primitives for /docs — "here is the source, here is what it
 * compiles to". These are server components with no client JS: icons are
 * resolved at build time through the studio's own `resolveService()`, so a
 * documented example can never drift from what the app actually renders.
 *
 * Dark mode is handled without JS by emitting the light and dark marks as a
 * pair of <img> and letting CSS pick one (see .ldg-ico-* in docs.css) — the
 * same swap `themedIcon()` performs on the canvas.
 */

function resolveIcon(service: string) {
  const entry = resolveService(service);
  const light = entry?.icon ?? FALLBACK_ICON;
  const dark = themedIcon(light, true);
  return {
    light,
    // null when the mark is already legible on a dark canvas
    dark: dark === light ? null : dark,
    label: entry?.label ?? service,
  };
}

/** A single node card: official mark plus the label the compiler would show. */
export function DNode({
  service,
  label,
  muted = false,
}: {
  service: string;
  label?: string;
  muted?: boolean;
}) {
  const { light, dark, label: resolved } = resolveIcon(service);
  const text = label ?? resolved;
  return (
    <div className={`ldg-node${muted ? " is-muted" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ldg-ico ldg-ico-light" src={light} alt="" loading="lazy" />
      {dark && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ldg-ico ldg-ico-dark" src={dark} alt="" loading="lazy" />
      )}
      <span className="ldg-node-label">{text}</span>
    </div>
  );
}

type EdgeKind = "solid" | "dashed" | "dotted" | "bi" | "reverse";

const DASH: Record<EdgeKind, string | undefined> = {
  solid: undefined,
  dashed: "7 5",
  dotted: "2 4",
  bi: undefined,
  reverse: undefined,
};

/**
 * Horizontal edge. `kind` mirrors the arrow forms in the language:
 * solid `->`, dashed `-->`, dotted `..>`, bidirectional `<->`, reversed `<-`.
 */
export function DEdge({
  kind = "solid",
  label,
  color,
  width = 62,
}: {
  kind?: EdgeKind;
  label?: string;
  color?: string;
  width?: number;
}) {
  const headRight = kind !== "reverse";
  const headLeft = kind === "bi" || kind === "reverse";
  // Keep the shaft clear of whichever arrowheads are present.
  const x1 = headLeft ? 11 : 1;
  const x2 = headRight ? width - 11 : width - 1;
  return (
    <span className="ldg-edge" style={color ? { color } : undefined}>
      {label && <span className="ldg-edge-label">{label}</span>}
      <svg
        viewBox={`0 0 ${width} 14`}
        width={width}
        height={14}
        aria-hidden="true"
        focusable="false"
      >
        <line
          x1={x1}
          y1={7}
          x2={x2}
          y2={7}
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeDasharray={DASH[kind]}
        />
        {headRight && (
          <path d={`M${width - 11} 2.6 L${width - 1} 7 L${width - 11} 11.4 Z`} fill="currentColor" />
        )}
        {headLeft && <path d="M11 2.6 L1 7 L11 11.4 Z" fill="currentColor" />}
      </svg>
    </span>
  );
}

/** Downward edge, for branches that drop below the main row. */
export function DEdgeDown({ label, color }: { label?: string; color?: string }) {
  return (
    <span className="ldg-edge is-down" style={color ? { color } : undefined}>
      <svg viewBox="0 0 14 40" width={14} height={40} aria-hidden="true" focusable="false">
        <line
          x1={7}
          y1={1}
          x2={7}
          y2={29}
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <path d="M2.6 29 L7 39 L11.4 29 Z" fill="currentColor" />
      </svg>
      {label && <span className="ldg-edge-label is-down">{label}</span>}
    </span>
  );
}

/**
 * Container. `kind` is the keyword used in the source (vpc, subnet, region …)
 * and is printed on the border exactly as the canvas draws it.
 */
export function DGroup({
  kind,
  name,
  children,
  tone = "primary",
}: {
  kind: string;
  name?: string;
  children: React.ReactNode;
  tone?: "primary" | "muted";
}) {
  return (
    <div className={`ldg-group tone-${tone}`}>
      <span className="ldg-group-tag">
        {kind}
        {name ? ` ${name}` : ""}
      </span>
      <div className="ldg-group-body">{children}</div>
    </div>
  );
}

/** Horizontal run of nodes/edges, vertically centred. */
export function DFlow({ children }: { children: React.ReactNode }) {
  return <div className="ldg-flow">{children}</div>;
}

/**
 * Vertical stack, horizontally centred. `gap: 0` butts rows together (a node
 * sitting directly under its downward edge); `gap: "lg"` separates the parallel
 * branches of a fan-out.
 */
export function DStack({
  children,
  gap = 0,
  align = "center",
}: {
  children: React.ReactNode;
  gap?: 0 | "lg";
  align?: "center" | "start";
}) {
  return (
    <div className={`ldg-stack${gap === "lg" ? " has-gap" : ""} align-${align}`}>
      {children}
    </div>
  );
}

/**
 * Framed "compiled output" surface. Scrolls horizontally on its own so a wide
 * diagram never widens the page.
 */
export function DCanvas({
  children,
  caption,
}: {
  children: React.ReactNode;
  caption?: string;
}) {
  return (
    <div className="ldg-canvas">
      <div className="ldg-canvas-inner">{children}</div>
      {caption && <p className="ldg-caption">{caption}</p>}
    </div>
  );
}

/** Source pane + compiled diagram, stacked inside one card. */
export function DExample({
  code,
  children,
  head = "source",
  caption,
}: {
  code: string;
  children: React.ReactNode;
  head?: string;
  caption?: string;
}) {
  return (
    <div className="ld-card ldg-example">
      <div className="ld-card-head">{head}</div>
      <pre className="ld-pre ld-pre-sm">
        <code>{code}</code>
      </pre>
      <div className="ldg-example-out">
        <div className="ld-card-head ldg-out-head">compiles to</div>
        <DCanvas caption={caption}>{children}</DCanvas>
      </div>
    </div>
  );
}
