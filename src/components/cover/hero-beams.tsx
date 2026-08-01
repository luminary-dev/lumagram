"use client";

import { useSyncExternalStore } from "react";
import Beams from "./beams";

/**
 * Brand wrapper around the vendored Beams background (ReactBits).
 *
 * Keeps the palette and tuning in one place, out of the vendored file, so
 * upstream can be re-pulled without losing our changes.
 *
 * Dark mode: a true-black canvas with lime beams — this is the "proper dark"
 * hero. Light mode: a transparent canvas over a pale plane base, so the beams
 * read as a soft accent wash on white rather than dark smudges.
 */

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* The theme lives on <html>, an external store; subscribing with
   useSyncExternalStore is simpler and lint-clean vs a useEffect+setState pair. */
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

export default function HeroBeams() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div className="hero-bends">
      <Beams
        beamNumber={16}
        beamWidth={2.4}
        beamHeight={22}
        rotation={28}
        speed={1.6}
        scale={0.18}
        noiseIntensity={dark ? 1.6 : 1.1}
        lightColor={dark ? "#a3e635" : "#84cc16"}
        diffuse={dark ? "#0b0b0d" : "#eef0ea"}
        background={dark ? "#0b0b0d" : undefined}
        frozen={prefersReducedMotion()}
      />
    </div>
  );
}
