"use client";

import { useEffect, useState } from "react";

/**
 * Progressive blur band that sits directly beneath the sticky header and fades
 * in once the page is scrolled, so content dissolves into the header instead of
 * cutting against it hard.
 *
 * The gradient is built from stacked layers rather than one blurred element:
 * `backdrop-filter` can't be animated across an axis, so each layer applies a
 * stronger blur over a shorter mask, and together they read as a smooth ramp.
 * Non-interactive (`pointer-events: none`) and sits below the header's z-index.
 */
export function ScrollBlur({ top = 60 }: { top?: number }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`scroll-blur${scrolled ? " is-on" : ""}`}
      style={{ top }}
    >
      <span className="scroll-blur-layer sb-1" />
      <span className="scroll-blur-layer sb-2" />
      <span className="scroll-blur-layer sb-3" />
      <span className="scroll-blur-layer sb-4" />
    </div>
  );
}
