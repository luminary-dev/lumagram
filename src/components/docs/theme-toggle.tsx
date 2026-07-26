"use client";

import { useTheme } from "next-themes";
import { SunMoon } from "lucide-react";

/**
 * Round bordered icon button matching the docs design's theme toggle.
 * Uses the app's next-themes class-based dark mode (`.dark` on <html>),
 * not the export's `[data-theme]` attribute. The icon is theme-agnostic
 * (as in the design), so no mounted-guard is needed.
 */
export function DocsThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      className="ld-theme-btn"
      aria-label="Toggle dark mode"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <SunMoon aria-hidden size={15} />
    </button>
  );
}
