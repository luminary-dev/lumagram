"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

/**
 * Loader/gate for the hero's Beams backdrop.
 *
 * WebGL and its shader are lazy, so nothing enters the initial bundle and
 * nothing loads at all unless it will actually be seen:
 *
 * - `ssr: false` keeps it out of the server render and the main chunk
 * - skipped on narrow viewports, where the copy needs the full width
 * - only fetched once the hero is near the viewport
 *
 * Under prefers-reduced-motion it still loads but paints a single static
 * frame — this is a background wash, not motion anyone needs shielding from.
 */
const HeroBeams = dynamic(() => import("./hero-beams"), { ssr: false });

export function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Reduced motion still gets the aurora, just as a single static frame —
    // it is a background wash, not an animation people need protecting from.
    if (!window.matchMedia("(min-width: 641px)").matches) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="hero-scene"
      aria-hidden="true"
    >
      {show && <HeroBeams />}
    </div>
  );
}
