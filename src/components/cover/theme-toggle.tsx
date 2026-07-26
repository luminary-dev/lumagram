"use client";

import { useTheme } from "next-themes";
import { SunMoon } from "lucide-react";

/**
 * Round icon button that lives in the cover header. Flips next-themes'
 * class-based dark mode. Icon is theme-agnostic, so no mounted-guard needed.
 */
export function CoverThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 36,
        height: 36,
        borderRadius: 999,
        border: "1px solid var(--border)",
        background: "transparent",
        color: "var(--foreground)",
        cursor: "pointer",
      }}
    >
      <SunMoon aria-hidden="true" style={{ width: 15, height: 15 }} />
    </button>
  );
}
