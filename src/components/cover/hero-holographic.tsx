"use client";

import { useSyncExternalStore } from "react";
import { HolographicWall } from "@/components/ui/holographic-wall-shadcnui";

/**
 * Brand wrapper around the Holographic Wall backdrop.
 *
 * Recolours the shipped gold/Egyptian effect to the Luminary lime and drives it
 * per theme: brighter lime glyphs over the near-black hero in dark mode, the
 * deeper lime with dark resting glyphs on white in light mode. The resting
 * glyphs stay faint so hero copy over the wall keeps its contrast; the lime
 * only blooms where the cursor is.
 */

/* Theme lives on <html>; subscribing to the class with useSyncExternalStore is
   simpler and lint-clean vs a useEffect + setState pair. */
function subscribe(onChange: () => void) {
  const obs = new MutationObserver(onChange);
  obs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => obs.disconnect();
}
const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => true;

export default function HeroHolographic() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div className="hero-bends">
      <HolographicWall
        fill
        intensity={0.85}
        radius={220}
        // Lime brand: bright #a3e635 on the dark hero, deeper #84cc16 on white.
        glowRgb={dark ? "163, 230, 53" : "132, 204, 22"}
        // Resting glyphs track the foreground so they read faintly in both themes.
        baseRgb={dark ? "244, 244, 245" : "13, 13, 15"}
        baseOpacity={dark ? 0.14 : 0.1}
      />
    </div>
  );
}
