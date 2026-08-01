"use client";

import { useEffect, useState } from "react";
import { themedIcon } from "@/lib/catalog";
import { DEMO_ICONS, SCRIPT } from "./dialects";

/* Tokens from the design runtime: a node/edge switches "on" once the typed
   stream has passed the matching piece of source. */
const TOKENS = [
  "Users",
  "CDN (cloudfront)",
  "vpc prod {",
  "ALB -> EC2",
  "-> RDS",
  "Redis (elasticache)",
] as const;

function useTyping() {
  const [chars, setChars] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Skip the animation: jump straight to the fully-typed script.
      const raf = requestAnimationFrame(() => setChars(SCRIPT.length));
      return () => cancelAnimationFrame(raf);
    }
    const tick = setInterval(
      () => setChars((c) => (c > SCRIPT.length + 40 ? 0 : c + 1)),
      34,
    );
    return () => clearInterval(tick);
  }, []);

  return {
    typed: SCRIPT.slice(0, chars),
    on: TOKENS.map((t) => chars >= SCRIPT.indexOf(t) + t.length),
  };
}

/* ------------------------------------------------------------------ */
/* Variant A pieces (rounded cards, primary-colored edges)             */
/* ------------------------------------------------------------------ */

function NodeA({ on, src, label }: { on: boolean; src: string; label: string }) {
  return (
    <div
      className={`demo-node${on ? " on" : ""}`}
      style={{
        display: "flex",
        width: 92,
        flexDirection: "column",
        alignItems: "center",
        gap: 7,
        borderRadius: 14,
        border: "1px solid var(--glass-border)",
        background: "var(--glass-bg-strong)",
        backdropFilter: "blur(10px) saturate(180%)",
        WebkitBackdropFilter: "blur(10px) saturate(180%)",
        boxShadow: "var(--glass-shadow)",
        padding: "13px 8px",
      }}
    >
      {/* The Users mark is near-black and vanished on the dark canvas: the
          studio swaps in a generated light variant via themedIcon(), and this
          mockup has to do the same or it silently disagrees with the app.
          Emitted as a pair and picked in CSS, so there's no hydration flash. */}
      {/* eslint-disable @next/next/no-img-element */}
      <img className="cv-ico cv-ico-light" src={src} alt="" />
      {themedIcon(src, true) !== src && (
        <img className="cv-ico cv-ico-dark" src={themedIcon(src, true)} alt="" />
      )}
      {/* eslint-enable @next/next/no-img-element */}
      <span style={{ fontSize: 11, fontWeight: 600, lineHeight: 1 }}>
        {label}
      </span>
    </div>
  );
}

function EdgeA({ on }: { on: boolean }) {
  return (
    <svg
      className={`demo-edge${on ? " on" : ""}`}
      viewBox="0 0 40 12"
      aria-hidden="true"
      style={{ height: 12, width: 34, flexShrink: 0, color: "var(--primary)" }}
    >
      <path
        className="draw"
        d="M1 6h30"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <path d="M31 1.6 39 6l-8 4.4z" fill="currentColor" />
    </svg>
  );
}

/** Vertical variant of EdgeA — used for the EC2 → Redis branch. */
function EdgeDownA({ on }: { on: boolean }) {
  return (
    <svg
      className={`demo-edge${on ? " on" : ""}`}
      viewBox="0 0 12 34"
      aria-hidden="true"
      style={{ width: 12, height: 28, flexShrink: 0, color: "var(--primary)" }}
    >
      <path
        className="draw"
        d="M6 1v24"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <path d="M1.6 25 6 33l4.4-8z" fill="currentColor" />
    </svg>
  );
}

/** Variant A hero mockup: browser chrome, typing source pane, live canvas. */
export function StudioDemo() {
  const { typed, on } = useTyping();

  return (
    <div
      style={{
        /* Longhand only — mixing `border` with `borderBottom` trips React's
           shorthand/non-shorthand style warning on re-render. */
        borderTop: "1px solid var(--glass-border)",
        borderLeft: "1px solid var(--glass-border)",
        borderRight: "1px solid var(--glass-border)",
        borderBottom: 0,
        borderRadius: "22px 22px 0 0",
        background: "var(--glass-bg)",
        backdropFilter: "blur(var(--glass-blur)) saturate(180%)",
        WebkitBackdropFilter: "blur(var(--glass-blur)) saturate(180%)",
        boxShadow: "var(--glass-shadow-lg)",
      }}
    >
      <div
        className="font-mono"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          borderBottom: "1px solid var(--border)",
          padding: "0 16px",
          height: 42,
          fontSize: 11,
          color: "var(--muted-foreground)",
        }}
      >
        <div style={{ display: "flex", gap: 6 }} aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{
                width: 9,
                height: 9,
                borderRadius: 999,
                background: "var(--border)",
              }}
            />
          ))}
        </div>
        <span>lumagram / studio</span>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: "var(--primary)",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 5,
              height: 5,
              borderRadius: 999,
              background: "var(--primary)",
            }}
          />
          live
        </span>
      </div>

      <div className="cv-studio-grid">
        <div
          className="cv-studio-src"
          style={{ padding: "18px 20px", background: "var(--glass-bg-soft)" }}
        >
          <div
            className="font-mono"
            style={{
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: ".1em",
              color: "var(--muted-foreground)",
            }}
          >
            source
          </div>
          <pre
            className="font-mono"
            style={{
              margin: "14px 0 0",
              fontSize: 13,
              lineHeight: "24px",
              whiteSpace: "pre-wrap",
              color: "var(--foreground)",
            }}
          >
            <code>
              {typed}
              <span className="caret" aria-hidden="true" />
            </code>
          </pre>
        </div>

        <div
          style={{
            position: "relative",
            padding: 26,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            aria-hidden="true"
            className="dots dots-drift"
            style={{ position: "absolute", inset: 0, opacity: 0.5 }}
          />
          <div
            style={{
              position: "relative",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: "14px 10px",
              maxWidth: "100%",
            }}
          >
            <NodeA on={on[0]} src={DEMO_ICONS.users} label="Users" />
            <EdgeA on={on[1]} />
            <NodeA on={on[1]} src={DEMO_ICONS.cdn} label="CDN" />
            <EdgeA on={on[2]} />
            {/* vpc prod container — a real nested group, with the EC2 → Redis
                branch dropping below the main ALB → EC2 → RDS row. */}
            <div
              className={`demo-node${on[2] ? " on" : ""}`}
              style={{
                position: "relative",
                borderRadius: 20,
                border:
                  "2px dashed color-mix(in oklab, var(--primary) 42%, transparent)",
                background:
                  "color-mix(in oklab, var(--primary) 4%, transparent)",
                padding: "16px 14px 14px",
              }}
            >
              <span
                className="font-mono"
                style={{
                  position: "absolute",
                  left: 12,
                  top: -8,
                  background: "var(--background)",
                  borderRadius: 999,
                  padding: "0 6px",
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: ".09em",
                  color: "var(--primary)",
                }}
              >
                vpc prod
              </span>
              {/* Main row stays perfectly aligned; the Redis branch is a second
                  row offset to sit directly beneath EC2 (92px node + 10px gap
                  + 34px edge + 10px gap = 146px). */}
              <div
                style={{ display: "flex", flexDirection: "column", gap: 0 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <NodeA on={on[2]} src={DEMO_ICONS.alb} label="ALB" />
                  <EdgeA on={on[3]} />
                  <NodeA on={on[3]} src={DEMO_ICONS.ec2} label="EC2" />
                  <EdgeA on={on[4]} />
                  <NodeA on={on[4]} src={DEMO_ICONS.rds} label="RDS" />
                </div>
                <div
                  style={{
                    marginLeft: 146,
                    width: 92,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <EdgeDownA on={on[5]} />
                  <NodeA on={on[5]} src={DEMO_ICONS.redis} label="Redis" />
                </div>
              </div>
            </div>
          </div>

          <div
            className="font-mono"
            style={{
              position: "absolute",
              right: 14,
              bottom: 12,
              display: "flex",
              gap: 6,
              fontSize: 10,
              fontWeight: 600,
              color: "var(--foreground)",
            }}
          >
            <span className="cv-demo-chip">fit</span>
            <span className="cv-demo-chip">export png</span>
          </div>
        </div>
      </div>
    </div>
  );
}
