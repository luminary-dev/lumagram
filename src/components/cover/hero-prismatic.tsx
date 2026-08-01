"use client";

import PrismaticBurst from "@/components/ui/prismatic-burst";

/**
 * Brand wrapper around the Prismatic Burst backdrop (ReactBits).
 *
 * Drives the burst with a Luminary lime gradient instead of the stock rainbow.
 * The hero pins the dark palette in both themes (see .cv-hero-showcase), so the
 * burst always sits on a dark field and can composite opaquely — its own dark
 * regions read as the hero background and the lime rays glow out of it.
 * Legibility over the copy is handled by the .hero-veil scrim.
 */

// Vivid lime ramp — brand greens through a pale highlight, no near-black so the
// rays stay luminous (the shader already darkens toward the gaps).
const LIME = ["#2f5d0a", "#4d7c0f", "#84cc16", "#a3e635", "#d9f99d"];

export default function HeroPrismatic() {
  return (
    <div className="hero-bends">
      <PrismaticBurst
        animationType="rotate3d"
        intensity={2.3}
        speed={0.45}
        distort={2.2}
        colors={LIME}
        rayCount={0}
        mixBlendMode="none"
      />
    </div>
  );
}
