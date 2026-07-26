"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./reveal";
import { DIALECTS, DIALECT_TABS, type DialectKey } from "./dialects";

/* ------------------------------------------------------------------ */
/* Variant A — "02 · syntax at a glance" section                       */
/* ------------------------------------------------------------------ */

export function SyntaxSectionA() {
  const [dialect, setDialect] = useState<DialectKey>("native");
  const d = DIALECTS[dialect];

  return (
    <section
      id="syntax"
      style={{
        borderBottom: "1px solid var(--border)",
        padding: "76px 0",
        scrollMarginTop: 70,
      }}
    >
      <div style={{ margin: "0 auto", maxWidth: 1200, padding: "0 28px" }}>
        <Reveal
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 24,
          }}
        >
          <div style={{ maxWidth: "56ch" }}>
            <div
              className="font-mono"
              style={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: ".1em",
                color: "var(--muted-foreground)",
              }}
            >
              02 · syntax at a glance
            </div>
            <h2
              style={{
                margin: "16px 0 0",
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1.04,
                letterSpacing: "-.035em",
              }}
            >
              Already know a syntax? Use that one.
            </h2>
            <Link
              className="ul"
              href="/docs"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                marginTop: 14,
                fontSize: 14,
                fontWeight: 600,
                color: "var(--foreground)",
              }}
            >
              Full how-to-use guide
              <ArrowRight aria-hidden="true" style={{ width: 14, height: 14 }} />
            </Link>
          </div>

          <div
            style={{
              display: "flex",
              gap: 6,
              padding: 5,
              border: "1px solid var(--border)",
              borderRadius: 999,
              background: "var(--muted)",
            }}
          >
            {DIALECT_TABS.map((t) => {
              const active = dialect === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  className="tabbtn font-mono"
                  aria-pressed={active}
                  onClick={() => setDialect(t.key)}
                  style={{
                    border: 0,
                    borderRadius: 999,
                    padding: "9px 16px",
                    fontSize: 12,
                    fontWeight: 700,
                    background: active ? "var(--primary)" : "transparent",
                    color: active
                      ? "var(--primary-foreground)"
                      : "var(--muted-foreground)",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal
          className="cv-syntax-grid"
          style={{
            marginTop: 32,
            border: "1px solid var(--border)",
            borderRadius: 20,
            overflow: "hidden",
            background: "var(--card)",
          }}
        >
          <div className="cv-syntax-left">
            <div
              className="font-mono"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid var(--border)",
                padding: "12px 20px",
                fontSize: 10,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: ".1em",
                color: "var(--muted-foreground)",
              }}
            >
              <span>{d.name}</span>
              <span style={{ color: "var(--primary)" }}>
                detected automatically
              </span>
            </div>
            <pre
              className="font-mono"
              style={{
                margin: 0,
                padding: 24,
                minHeight: 230,
                fontSize: 13,
                lineHeight: "26px",
                whiteSpace: "pre-wrap",
              }}
            >
              <code>{d.code}</code>
            </pre>
          </div>

          <div style={{ padding: "24px 28px" }}>
            <p
              style={{
                margin: "0 0 20px",
                fontSize: 15,
                lineHeight: 1.6,
                color: "var(--muted-foreground)",
              }}
            >
              {d.note}
            </p>
            <div
              style={{
                display: "grid",
                gap: 0,
                borderTop: "1px solid var(--cv-hair)",
              }}
            >
              {d.cheats.map((c) => (
                <div
                  key={c.t}
                  className="rowhi"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0,150px) minmax(0,1fr)",
                    gap: 16,
                    alignItems: "baseline",
                    borderBottom: "1px solid var(--cv-hair)",
                    padding: "11px 8px",
                  }}
                >
                  <code
                    className="font-mono"
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "var(--primary)",
                    }}
                  >
                    {c.t}
                  </code>
                  <span
                    style={{
                      fontSize: 13,
                      lineHeight: 1.5,
                      color: "var(--muted-foreground)",
                    }}
                  >
                    {c.d}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Variant B — "02 · reference" dialect tabs + cheat table             */
/* ------------------------------------------------------------------ */

export function DialectExplorerB() {
  const [dialect, setDialect] = useState<DialectKey>("native");
  const d = DIALECTS[dialect];

  return (
    <>
      <Reveal
        style={{
          marginTop: 28,
          display: "flex",
          gap: 0,
          borderBottom: "1px solid var(--cv-hair)",
        }}
      >
        {DIALECT_TABS.map((t) => {
          const active = dialect === t.key;
          return (
            <button
              key={t.key}
              type="button"
              className="tabbtn font-mono"
              aria-pressed={active}
              onClick={() => setDialect(t.key)}
              style={{
                border: 0,
                borderBottom: `2px solid ${active ? "var(--primary)" : "transparent"}`,
                background: "transparent",
                padding: "10px 18px",
                fontSize: 11,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: ".1em",
                color: active ? "var(--foreground)" : "var(--muted-foreground)",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </Reveal>

      <Reveal className="cv-b-ref-grid" style={{ marginTop: 26 }}>
        <div>
          <pre
            className="font-mono"
            style={{
              margin: 0,
              borderLeft: "2px solid var(--primary)",
              padding: "4px 0 4px 18px",
              fontSize: 13,
              lineHeight: "26px",
              whiteSpace: "pre-wrap",
            }}
          >
            <code>{d.code}</code>
          </pre>
          <p
            style={{
              margin: "22px 0 0",
              fontSize: 15,
              lineHeight: 1.6,
              color: "var(--muted-foreground)",
            }}
          >
            {d.note}
          </p>
        </div>

        <div style={{ borderTop: "1px solid var(--cv-hair)" }}>
          {d.cheats.map((c) => (
            <div
              key={c.t}
              className="rowhi"
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0,140px) minmax(0,1fr)",
                gap: 14,
                alignItems: "baseline",
                borderBottom: "1px solid var(--cv-hair)",
                padding: "10px 6px",
              }}
            >
              <code
                className="font-mono"
                style={{ fontSize: 12, fontWeight: 700 }}
              >
                {c.t}
              </code>
              <span
                style={{
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: "var(--muted-foreground)",
                }}
              >
                {c.d}
              </span>
            </div>
          ))}
        </div>
      </Reveal>
    </>
  );
}
