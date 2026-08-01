"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

/**
 * Loader/gate for the hero's Holographic Wall backdrop.
 *
 * It is lazy, so nothing enters the initial bundle and nothing loads at all
 * unless it will actually be seen:
 *
 * - `ssr: false` keeps it out of the server render and the main chunk
 * - skipped on narrow viewports, where the copy needs the full width and the
 *   cursor-driven effect has no pointer to follow
 * - only mounted once the hero is near the viewport
 */
const HeroHolographic = dynamic(() => import("./hero-holographic"), {
  ssr: false,
});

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
      {show && <HeroHolographic />}
    </div>
  );
}
