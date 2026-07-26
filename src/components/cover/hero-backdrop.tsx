"use client";

import { useEffect, useRef } from "react";

/**
 * Interactive hero backdrop. Three pixel-aligned plates per theme:
 *
 *   base  — dim circuit, the resting state
 *   alt   — same circuit, different traces lit; cycles against base for drift
 *   lit   — the whole board surging; far too loud to show statically, so it is
 *           only ever revealed through a mask
 *
 * On pointer enter the lit plate sweeps across once (the "surge"), then a
 * spotlight follows the cursor, energising whatever part of the circuit you
 * point at. The spotlight position is a CSS custom property registered with
 * @property, so the browser interpolates it and the light trails the cursor
 * instead of snapping to it — that lag is most of what sells the effect.
 *
 * Listeners are attached to the parent hero <section> so the page stays a
 * server component; this layer itself is pointer-events: none.
 */
export function HeroBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const host = layer?.parentElement;
    if (!layer || !host) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Coarse pointers have no hover; leave the calm resting state alone.
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let frame = 0;
    let surgeTimer: ReturnType<typeof setTimeout> | undefined;

    const move = (e: PointerEvent) => {
      if (frame) return;
      const { clientX, clientY } = e;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = host.getBoundingClientRect();
        layer.style.setProperty("--hero-mx", `${clientX - r.left}px`);
        layer.style.setProperty("--hero-my", `${clientY - r.top}px`);
      });
    };

    const enter = (e: PointerEvent) => {
      // Seed the position before the spotlight opens, or it expands from
      // wherever the cursor was last time.
      const r = host.getBoundingClientRect();
      layer.style.setProperty("--hero-mx", `${e.clientX - r.left}px`);
      layer.style.setProperty("--hero-my", `${e.clientY - r.top}px`);
      layer.classList.add("is-live");
      // Restart the sweep on every entry rather than only the first.
      layer.classList.remove("is-surging");
      void layer.offsetWidth; // reflow so the animation can replay
      layer.classList.add("is-surging");
      clearTimeout(surgeTimer);
      surgeTimer = setTimeout(() => layer.classList.remove("is-surging"), 1300);
    };

    const leave = () => layer.classList.remove("is-live");

    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(surgeTimer);
    };
  }, []);

  return (
    <div className="hero-bg" ref={ref} aria-hidden="true">
      {/* eslint-disable @next/next/no-img-element */}
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} className={`hero-theme hero-theme-${theme}`}>
          <img
            className="hero-plate hero-plate-base"
            src={`/hero/hero-${theme}.webp`}
            alt=""
            fetchPriority="high"
          />
          <img
            className="hero-plate hero-plate-alt"
            src={`/hero/hero-${theme}-alt.webp`}
            alt=""
          />
          <img
            className="hero-plate hero-plate-lit"
            src={`/hero/hero-${theme}-lit.webp`}
            alt=""
            loading="lazy"
          />
          <img
            className="hero-plate hero-plate-surge"
            src={`/hero/hero-${theme}-lit.webp`}
            alt=""
            loading="lazy"
          />
          {/* Blended pool of accent light under the cursor. Without this the
              reveal is nearly invisible in light theme, where the lit plate
              only recolours hairlines against white. */}
          <span className="hero-glow" />
        </div>
      ))}
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  );
}
