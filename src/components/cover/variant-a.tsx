import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "./reveal";
import { StudioDemo } from "./typing-demo";
import { SyntaxSectionA } from "./dialect-panel";
import { STATS } from "./dialects";

/** Slide-fill CTA pill (rounded flavor used across variant A). */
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
        background: "var(--foreground)",
        padding: pad,
        fontSize,
        fontWeight: 700,
        color: "var(--background)",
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
    <div>
      {/* ------------------------------------------------------ header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 60,
          borderBottom: "1px solid var(--border)",
          background: "color-mix(in oklab, var(--background) 82%, transparent)",
          backdropFilter: "blur(12px)",
        }}
      >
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
          <nav
            style={{
              marginLeft: 32,
              display: "flex",
              gap: 24,
              fontSize: 13,
              color: "var(--muted-foreground)",
            }}
          >
            <Link className="ul" href="/docs">
              Docs
            </Link>
          </nav>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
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
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          borderBottom: "1px solid var(--border)",
        }}
      >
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
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "14%",
            top: -60,
            height: 380,
            width: 760,
            maxWidth: "100%",
            background:
              "radial-gradient(closest-side, var(--primary), transparent 70%)",
            opacity: 0.13,
            filter: "blur(70px)",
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

          <Reveal
            delay={140}
            style={{
              marginTop: 30,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              gap: 44,
            }}
          >
            <p
              style={{
                margin: 0,
                maxWidth: "52ch",
                fontSize: 18,
                lineHeight: 1.6,
                color: "var(--muted-foreground)",
              }}
            >
              Five lines of plain text compile to a laid-out, icon-accurate
              cloud diagram. ELK layered routing, nested VPCs and subnets,
              7,900+ official AWS / Azure / GCP marks, PNG out. Everything runs
              in the tab you already have open.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <PillA
                label="Open the studio"
                pad="19px 36px"
                fontSize={17}
                iconSize={19}
              />
              <span
                className="font-mono"
                style={{
                  fontSize: 11,
                  color: "var(--muted-foreground)",
                  textAlign: "center",
                }}
              >
                free · no sign-up · MIT licensed
              </span>
            </div>
          </Reveal>

          <Reveal delay={200} style={{ margin: "44px 0 0" }}>
            <StudioDemo />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------- stats strip */}
      <section style={{ borderBottom: "1px solid var(--border)" }}>
        <div
          className="cv-stats-grid"
          style={{ margin: "0 auto", maxWidth: 1200 }}
        >
          {STATS.map((s) => (
            <Reveal
              key={s.v}
              style={{
                padding: "26px 28px",
                borderRight: "1px solid var(--border)",
              }}
            >
              <div
                className="font-mono"
                style={{
                  fontSize: 34,
                  fontWeight: 700,
                  letterSpacing: "-.03em",
                  color: "var(--primary)",
                }}
              >
                {s.v}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: "var(--muted-foreground)",
                }}
              >
                {s.k}
              </div>
            </Reveal>
          ))}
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
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: "20%",
            height: 340,
            width: 800,
            maxWidth: "100%",
            transform: "translateX(-50%)",
            background:
              "radial-gradient(closest-side, var(--primary), transparent 70%)",
            opacity: 0.14,
            filter: "blur(70px)",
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
              fontSize: 17,
              lineHeight: 1.6,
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
              href="/docs"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                borderRadius: 999,
                border: "1px solid var(--border)",
                padding: "20px 32px",
                fontSize: 16,
                fontWeight: 600,
                color: "var(--foreground)",
              }}
            >
              Read the docs
              <ArrowUpRight aria-hidden="true" style={{ width: 16, height: 16 }} />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ------------------------------------------------------ footer */}
      <footer
        className="font-mono"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          borderTop: "1px solid var(--border)",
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
        <a
          className="ul"
          href="https://luminary-dev.xyz"
          target="_blank"
          rel="noreferrer"
          style={{ color: "var(--foreground)" }}
        >
          luminary-dev.xyz
        </a>
      </footer>
    </div>
  );
}
