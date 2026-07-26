/**
 * Hero backdrop: two near-identical "frames" of the same routing artwork per
 * theme. The alt frame lights different traces and moves the pulse points, so
 * cross-fading between them on hover reads as light travelling through the
 * circuit — the look of a video loop from two 10 KB stills, with no <video>,
 * no JS and no decode cost.
 *
 * The frames are pixel-aligned (produced with the image *edit* endpoint from
 * the base plate, not regenerated), and by construction the left 40% is
 * identical in both, so nothing flickers behind the headline.
 *
 * Theme selection is CSS-only via the `.dark` class, which avoids the
 * next-themes hydration flash a JS swap would introduce.
 */
export function HeroBackdrop() {
  return (
    <div className="hero-bg" aria-hidden="true">
      {/* eslint-disable @next/next/no-img-element */}
      <img
        className="hero-plate hero-theme-light"
        src="/hero/hero-light.webp"
        alt=""
        fetchPriority="high"
      />
      <img
        className="hero-plate hero-plate-alt hero-theme-light"
        src="/hero/hero-light-alt.webp"
        alt=""
      />
      <img
        className="hero-plate hero-theme-dark"
        src="/hero/hero-dark.webp"
        alt=""
        fetchPriority="high"
      />
      <img
        className="hero-plate hero-plate-alt hero-theme-dark"
        src="/hero/hero-dark-alt.webp"
        alt=""
      />
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  );
}
