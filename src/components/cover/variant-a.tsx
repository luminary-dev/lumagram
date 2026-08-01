import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "./reveal";
import { StudioDemo } from "./typing-demo";
import { SyntaxSectionA } from "./dialect-panel";
import { CoverThemeToggle } from "./theme-toggle";
import { HeroScene } from "./hero-scene";
import { ScrollBlur } from "@/components/scroll-blur";

/** Slide-fill CTA pill — the highlighted accent action used across the page. */
function PillA({
  label,
  pad,
  fontSize,
  iconSize,
}: {
  label: string;
  pad: string;
  fontSize: number;
  iconSize: number;
}) {
  return (
    <Link
      className="pill"
      href="/app"
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        overflow: "hidden",
        borderRadius: 999,
        background: "var(--primary)",
        boxShadow:
          "0 10px 30px color-mix(in oklab, var(--primary) 55%, transparent), 0 2px 8px rgba(0,0,0,.18)",
        padding: pad,
        fontSize,
        fontWeight: 700,
        color: "var(--primary-foreground)",
      }}
    >
      <span className="pill-fill" aria-hidden="true" />
      <span className="pill-label">{label}</span>
      <ArrowRight
        className="pill-arrow"
        aria-hidden="true"
        style={{ width: iconSize, height: iconSize }}
      />
    </Link>
  );
}

/** Variant A — "Live compiler": editorial hero over a live studio mockup. */
export function VariantA() {
  return (
    <div className="cv-root">
      {/* Progressive blur band under the 60px header, fades in on scroll. */}
      <ScrollBlur top={60} />

      {/* ------------------------------------------------------ header */}
      <header className="cv-header">
        <div
          style={{
            margin: "0 auto",
            display: "flex",
            height: 60,
            maxWidth: 1200,
            alignItems: "center",
            gap: 14,
            padding: "0 28px",
          }}
        >
          <a
            href="https://luminary-dev.xyz"
            target="_blank"
            rel="noreferrer"
            style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-.04em" }}
          >
            Luminary<span style={{ color: "var(--primary)" }}>.</span>
          </a>
          <span
            aria-hidden="true"
            style={{ width: 1, height: 15, background: "var(--border)" }}
          />
          <span
            className="font-mono"
            style={{ fontSize: 13, fontWeight: 700, letterSpacing: "-.01em" }}
          >
            lumagram
          </span>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <CoverThemeToggle />
            <Link
              href="/app"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                borderRadius: 999,
                background: "var(--primary)",
                padding: "9px 18px",
                fontSize: 13,
                fontWeight: 700,
                color: "var(--primary-foreground)",
              }}
            >
              Open studio
              <ArrowRight aria-hidden="true" style={{ width: 14, height: 14 }} />
            </Link>
          </div>
        </div>
      </header>

      {/* -------------------------------------------------------- hero */}
      {/* Dark showcase band in both themes: the Prismatic Burst is a glow
          effect that only reads on a dark field, so the hero pins the dark
          design tokens (see .cv-hero-showcase) regardless of the page theme. */}
      <section
        className="cv-hero-showcase"
        style={{
          position: "relative",
          overflow: "hidden",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <HeroScene />
        {/* Legibility veil. The bends animate, so the shader's own mask can
            only ever be right *on average* — at some frames a bright band
            drifts under the headline and the copy washes out. This layer is a
            wash of the page background sat between the shader and the text, so
            contrast has a floor no matter what frame is on screen. The inner
            box mirrors the 1200px copy column (plus bleed) so the wash tracks
            the text at every viewport instead of drifting with the window. */}
        <div className="hero-veil" aria-hidden="true">
          <span />
        </div>
        <div
          aria-hidden="true"
          className="dots"
          style={{
            position: "absolute",
            inset: 0,
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 80% at 30% 20%, black 20%, transparent 72%)",
            maskImage:
              "radial-gradient(ellipse 80% 80% at 30% 20%, black 20%, transparent 72%)",
          }}
        />
        <div
          style={{
            position: "relative",
            margin: "0 auto",
            maxWidth: 1200,
            padding: "76px 28px 0",
          }}
        >
          <Reveal
            className="font-mono"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: ".1em",
              color: "var(--muted-foreground)",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 6,
                height: 6,
                borderRadius: 999,
                background: "var(--primary)",
              }}
            />
            text → diagram compiler · a Luminary product
          </Reveal>

          <Reveal delay={60}>
            <h1
              style={{
                margin: "22px 0 0",
                maxWidth: "16ch",
                fontSize: "clamp(48px,6.2vw,88px)",
                fontWeight: 800,
                lineHeight: 0.92,
                letterSpacing: "-.045em",
                textWrap: "balance",
              }}
            >
              Write the
              <br />
              architecture.
              <br />
              <span style={{ color: "var(--primary)" }}>Get the diagram.</span>
            </h1>
          </Reveal>

          <Reveal delay={140} style={{ marginTop: 30 }}>
            <p
              style={{
                margin: 0,
                maxWidth: "54ch",
                fontSize: 19.5,
                lineHeight: 1.62,
                color: "var(--muted-foreground)",
              }}
            >
              A handful of plain-text lines become a laid-out, icon-accurate
              cloud diagram — ELK orthogonal routing, nested clouds, VPCs and
              subnets, and 7,800+ official AWS, Azure and GCP marks. It
              auto-detects your syntax, exports crisp PNGs, and runs entirely in
              the browser tab you already have open.
            </p>
          </Reveal>

          {/* Both actions on their own centred row: they were tucked to the
              right of the paragraph, which buried the primary CTA. */}
          <Reveal
            delay={190}
            style={{
              marginTop: 40,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <PillA
              label="Open the studio"
              pad="22px 44px"
              fontSize={18}
              iconSize={20}
            />
            <Link
              className="pill-ghost"
              href="/docs"
              style={{ padding: "22px 38px", fontSize: 17, fontWeight: 700 }}
            >
              Read the docs
              <ArrowUpRight aria-hidden="true" style={{ width: 18, height: 18 }} />
            </Link>
          </Reveal>

          <Reveal delay={200} style={{ margin: "44px 0 0" }}>
            <StudioDemo />
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------- syntax reference */}
      <SyntaxSectionA />

      {/* ------------------------------------------------- closing CTA */}
      <section
        style={{ position: "relative", overflow: "hidden", padding: "88px 0 96px" }}
      >
        <div
          aria-hidden="true"
          className="dots"
          style={{
            position: "absolute",
            inset: 0,
            WebkitMaskImage:
              "radial-gradient(ellipse 60% 70% at 50% 50%, black 10%, transparent 70%)",
            maskImage:
              "radial-gradient(ellipse 60% 70% at 50% 50%, black 10%, transparent 70%)",
          }}
        />
        <Reveal
          style={{
            position: "relative",
            margin: "0 auto",
            maxWidth: 1200,
            padding: "0 28px",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              margin: "0 auto",
              maxWidth: "22ch",
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: "-.04em",
            }}
          >
            First diagram in about a minute.
          </h2>
          <p
            style={{
              margin: "20px auto 0",
              maxWidth: "46ch",
              fontSize: 18.5,
              lineHeight: 1.62,
              color: "var(--muted-foreground)",
            }}
          >
            Nothing to install, nothing to sign. Open the studio, type one
            arrow, watch it lay itself out.
          </p>
          <div
            style={{
              marginTop: 36,
              display: "flex",
              justifyContent: "center",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            <PillA
              label="Open the studio"
              pad="20px 40px"
              fontSize={18}
              iconSize={20}
            />
            <Link
              className="pill-ghost"
              href="/docs"
              style={{ padding: "20px 32px", fontSize: 16, fontWeight: 600 }}
            >
              Read the docs
              <ArrowUpRight aria-hidden="true" style={{ width: 16, height: 16 }} />
            </Link>
          </div>
          {/* The footer address is easy to miss; the closing CTA is where a
              reader who is still unsure actually stops. */}
          <p
            className="font-mono"
            style={{
              margin: "26px auto 0",
              fontSize: 12.5,
              color: "var(--muted-foreground)",
            }}
          >
            Questions, feedback or support —{" "}
            <a
              className="ul"
              href="mailto:support@luminary-dev.xyz"
              style={{ color: "var(--primary-text)", fontWeight: 600 }}
            >
              support@luminary-dev.xyz
            </a>
          </p>
        </Reveal>
      </section>

      {/* ------------------------------------------------------ footer */}
      <footer
        className="font-mono cv-footer"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          padding: "18px 28px",
          fontSize: 11,
          color: "var(--muted-foreground)",
        }}
      >
        <p style={{ margin: 0 }}>
          <span
            className="font-sans"
            style={{
              fontWeight: 800,
              letterSpacing: "-.04em",
              color: "var(--foreground)",
            }}
          >
            Luminary<span style={{ color: "var(--primary)" }}>.</span>
          </span>
          &nbsp;&nbsp;lumagram · MIT · icon assets remain property of their
          owners
        </p>
        <span style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Link className="ul" href="/docs" style={{ color: "var(--foreground)" }}>
            Docs
          </Link>
          <a
            className="ul"
            href="mailto:support@luminary-dev.xyz"
            style={{ color: "var(--foreground)" }}
          >
            support@luminary-dev.xyz
          </a>
          <a
            className="ul"
            href="https://luminary-dev.xyz"
            target="_blank"
            rel="noreferrer"
            style={{ color: "var(--foreground)" }}
          >
            luminary-dev.xyz
          </a>
        </span>
      </footer>
    </div>
  );
}
