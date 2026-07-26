"use client";

import { useEffect, useRef } from "react";

/**
 * Hero backdrop: an exploded 3D architecture diagram rendered as three depth
 * layers per theme (far / subject / near), parallaxed against the cursor.
 *
 * Parallax is what makes a flat image read as dimensional — the layers move at
 * different rates, so the near slabs sweep past the far ones. The whole stack
 * also tilts slightly on a perspective container, which sells the 3D more than
 * any amount of glow did.
 *
 * Cursor position is written to `--px` / `--py` as a -0.5…0.5 offset from the
 * hero's centre. Both are registered with @property, so the browser interpolates
 * them and the layers *drift* toward the cursor rather than snapping — the lag
 * is the effect.
 *
 * Listeners attach to the parent hero <section> so the page stays a server
 * component; this layer is aria-hidden and pointer-events: none.
 */
export function HeroBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const host = layer?.parentElement;
    if (!layer || !host) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // No cursor to follow on touch; the static composition stands on its own.
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let frame = 0;

    const move = (e: PointerEvent) => {
      if (frame) return;
      const { clientX, clientY } = e;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = host.getBoundingClientRect();
        if (!r.width || !r.height) return;
        layer.style.setProperty("--px", `${(clientX - r.left) / r.width - 0.5}`);
        layer.style.setProperty("--py", `${(clientY - r.top) / r.height - 0.5}`);
      });
    };

    const enter = () => layer.classList.add("is-live");
    const leave = () => {
      layer.classList.remove("is-live");
      // Ease back to rest instead of holding the last cursor offset.
      layer.style.setProperty("--px", "0");
      layer.style.setProperty("--py", "0");
    };

    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="hero-bg" ref={ref} aria-hidden="true">
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} className={`hero-theme hero-theme-${theme}`}>
          <div className="hero-stage">
            {/* eslint-disable @next/next/no-img-element */}
            <img
              className="hero-layer hero-layer-back"
              src={`/hero/hero3d-${theme}-back.webp`}
              alt=""
            />
            <img
              className="hero-layer hero-layer-mid"
              src={`/hero/hero3d-${theme}-mid.webp`}
              alt=""
              fetchPriority="high"
            />
            <img
              className="hero-layer hero-layer-front"
              src={`/hero/hero3d-${theme}-front.webp`}
              alt=""
            />
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>
      ))}
    </div>
  );
}
