"use client";

import { useSyncExternalStore } from "react";
import { GridScan } from "@/components/ui/grid-scan";

/**
 * Brand wrapper around the Grid Scan backdrop (ReactBits).
 *
 * The canvas is transparent, so it composites over the theme background — the
 * grid lines just need a colour that reads against it. Dark mode uses dim lines
 * on black; light mode uses soft grey lines on white. The sweeping scan pulse is
 * the Luminary lime in both themes. The grid also leans toward the cursor.
 */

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

export default function HeroGridScan() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div className="hero-bends">
      <GridScan
        gridScale={0.1}
        lineThickness={1.7}
        lineJitter={0.06}
        scanDirection="pingpong"
        scanDuration={2.4}
        scanDelay={1.2}
        scanOpacity={0.6}
        noiseIntensity={0.008}
        // Grid lines: clearly visible on the dark hero, light/airy on white so
        // the copy reads over them without needing a scrim.
        linesColor={dark ? "#98a1b3" : "#e2e6ec"}
        // Scan pulse: brand lime, a touch deeper in light mode so it reads on white.
        scanColor={dark ? "#a3e635" : "#65a30d"}
      />
    </div>
  );
}
