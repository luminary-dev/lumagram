"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { SunMoon } from "lucide-react";

type Dir = "A" | "B";

function tabStyle(active: boolean): CSSProperties {
  return {
    border: 0,
    borderRadius: 999,
    padding: "8px 14px",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: ".08em",
    textTransform: "uppercase",
    background: active ? "var(--foreground)" : "transparent",
    color: active ? "var(--background)" : "var(--muted-foreground)",
  };
}

/**
 * Client shell around the two server-rendered page variants: holds the
 * A/B direction state and renders the floating switcher (design tabs +
 * theme toggle) pinned to the bottom of the viewport.
 */
export function CoverShell({ a, b }: { a: ReactNode; b: ReactNode }) {
  const [dir, setDir] = useState<Dir>("A");
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="cv-root">
      {dir === "A" ? a : b}

      <div
        style={{
          position: "fixed",
          left: "50%",
          bottom: 20,
          zIndex: 200,
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: 5,
          borderRadius: 999,
          border: "1px solid var(--border)",
          background: "color-mix(in oklab, var(--background) 86%, transparent)",
          backdropFilter: "blur(14px)",
          boxShadow: "0 12px 40px rgba(0,0,0,.16)",
        }}
      >
        <button
          type="button"
          className="tabbtn font-mono"
          aria-pressed={dir === "A"}
          onClick={() => setDir("A")}
          style={tabStyle(dir === "A")}
        >
          A · Live compiler
        </button>
        <button
          type="button"
          className="tabbtn font-mono"
          aria-pressed={dir === "B"}
          onClick={() => setDir("B")}
          style={tabStyle(dir === "B")}
        >
          B · Spec sheet
        </button>
        <span
          aria-hidden="true"
          style={{
            width: 1,
            height: 18,
            background: "var(--border)",
            margin: "0 4px",
          }}
        />
        <button
          type="button"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 32,
            height: 32,
            borderRadius: 999,
            border: 0,
            background: "transparent",
            color: "var(--foreground)",
            cursor: "pointer",
          }}
        >
          <SunMoon aria-hidden="true" style={{ width: 15, height: 15 }} />
        </button>
      </div>
    </div>
  );
}
