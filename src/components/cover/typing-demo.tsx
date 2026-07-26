"use client";

import { useEffect, useState } from "react";
import { DEMO_ICONS, SCRIPT } from "./dialects";

/* Tokens from the design runtime: a node/edge switches "on" once the typed
   stream has passed the matching piece of source. */
const TOKENS = [
  "Users",
  "CDN (cloudfront)",
  "vpc prod {",
  "ALB -> EC2",
  "-> RDS",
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
        border: "1px solid var(--border)",
        background: "var(--card)",
        padding: "13px 8px",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" style={{ width: 34, height: 34 }} />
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

/** Variant A hero mockup: browser chrome, typing source pane, live canvas. */
export function StudioDemo() {
  const { typed, on } = useTyping();

  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderBottom: 0,
        borderRadius: "18px 18px 0 0",
        background: "var(--card)",
        boxShadow:
          "0 -1px 60px color-mix(in oklab, var(--primary) 9%, transparent)",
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
          style={{ padding: "18px 20px", background: "var(--muted)" }}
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
            <div
              className={`demo-node${on[2] ? " on" : ""}`}
              style={{
                position: "relative",
                borderRadius: 18,
                border:
                  "2px dashed color-mix(in oklab, var(--primary) 42%, transparent)",
                padding: "14px 12px 12px",
              }}
            >
              <span
                className="font-mono"
                style={{
                  position: "absolute",
                  left: 12,
                  top: -8,
                  background: "var(--card)",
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
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <NodeA on={on[2]} src={DEMO_ICONS.alb} label="ALB" />
                <EdgeA on={on[3]} />
                <NodeA on={on[3]} src={DEMO_ICONS.ec2} label="EC2" />
                <EdgeA on={on[4]} />
                <NodeA on={on[4]} src={DEMO_ICONS.rds} label="RDS" />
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
              color: "var(--muted-foreground)",
            }}
          >
            <span
              style={{
                border: "1px solid var(--border)",
                borderRadius: 6,
                padding: "3px 7px",
                background: "var(--card)",
              }}
            >
              fit
            </span>
            <span
              style={{
                border: "1px solid var(--border)",
                borderRadius: 6,
                padding: "3px 7px",
                background: "var(--card)",
              }}
            >
              export png
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Variant B pieces (square boxes, ink edges, mono labels)             */
/* ------------------------------------------------------------------ */

function NodeB({ on, src, label }: { on: boolean; src: string; label: string }) {
  return (
    <div
      className={`demo-node${on ? " on" : ""}`}
      style={{
        display: "flex",
        width: 86,
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        border: "1px solid var(--foreground)",
        background: "var(--background)",
        padding: "12px 8px",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" style={{ width: 30, height: 30 }} />
      <span className="font-mono" style={{ fontSize: 10 }}>
        {label}
      </span>
    </div>
  );
}

function EdgeB({ on }: { on: boolean }) {
  return (
    <svg
      className={`demo-edge${on ? " on" : ""}`}
      viewBox="0 0 40 12"
      aria-hidden="true"
      style={{
        height: 12,
        width: 30,
        flexShrink: 0,
        color: "var(--foreground)",
      }}
    >
      <path
        className="draw"
        d="M1 6h30"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <path d="M31 1.6 39 6l-8 4.4z" fill="currentColor" />
    </svg>
  );
}

/** Variant B "01 · compile" row: typing source + flat spec-sheet canvas. */
export function CompileDemo() {
  const { typed, on } = useTyping();

  return (
    <div className="cv-b-compile-grid">
      <pre
        className="font-mono"
        style={{
          margin: 0,
          border: "1px solid var(--cv-hair)",
          padding: 20,
          fontSize: 13,
          lineHeight: "24px",
          whiteSpace: "pre-wrap",
          background: "var(--muted)",
        }}
      >
        <code>
          {typed}
          <span className="caret" aria-hidden="true" />
        </code>
      </pre>

      <div
        style={{
          position: "relative",
          border: "1px solid var(--cv-hair)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          minHeight: 240,
        }}
      >
        <div
          aria-hidden="true"
          className="dots dots-drift"
          style={{ position: "absolute", inset: 0, opacity: 0.45 }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <NodeB on={on[0]} src={DEMO_ICONS.users} label="Users" />
          <EdgeB on={on[1]} />
          <NodeB on={on[1]} src={DEMO_ICONS.cdn} label="CDN" />
          <EdgeB on={on[2]} />
          <div
            className={`demo-node${on[2] ? " on" : ""}`}
            style={{
              position: "relative",
              border: "1px dashed var(--foreground)",
              padding: "16px 12px 12px",
            }}
          >
            <span
              className="font-mono"
              style={{
                position: "absolute",
                left: 10,
                top: -8,
                background: "var(--background)",
                padding: "0 5px",
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: ".1em",
                color: "var(--muted-foreground)",
              }}
            >
              vpc prod
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <NodeB on={on[2]} src={DEMO_ICONS.alb} label="ALB" />
              <EdgeB on={on[3]} />
              <NodeB on={on[3]} src={DEMO_ICONS.ec2} label="EC2" />
              <EdgeB on={on[4]} />
              <NodeB on={on[4]} src={DEMO_ICONS.rds} label="RDS" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
