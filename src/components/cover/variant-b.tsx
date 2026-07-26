import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./reveal";
import { CompileDemo } from "./typing-demo";
import { DialectExplorerB } from "./dialect-panel";
import { SPECS } from "./dialects";

/** Slide-fill CTA (square, mono, uppercase flavor used across variant B). */
function PillB({ pad }: { pad: string }) {
  return (
    <Link
      className="pill font-mono"
      href="/app"
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        overflow: "hidden",
        borderRadius: 0,
        background: "var(--foreground)",
        padding: pad,
        fontSize: 13,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: ".08em",
        color: "var(--background)",
      }}
    >
      <span className="pill-fill" aria-hidden="true" />
      <span className="pill-label">Open studio</span>
      <ArrowRight
        className="pill-arrow"
        aria-hidden="true"
        style={{ width: 16, height: 16 }}
      />
    </Link>
  );
}

/** Left rail cell of a spec-sheet row. */
function Rail({
  n,
  sub,
  pad,
}: {
  n?: string;
  sub?: string;
  pad?: string;
}) {
  return (
    <div
      className="cv-b-railbar font-mono"
      style={{
        padding: pad,
        fontSize: 11,
        letterSpacing: ".1em",
        color: "var(--muted-foreground)",
      }}
    >
      {n}
      {sub && (
        <>
          <br />
          <span style={{ fontSize: 10 }}>{sub}</span>
        </>
      )}
    </div>
  );
}

/** Variant B — "Spec sheet": mono-rail engineering-document layout. */
export function VariantB() {
  return (
    <div style={{ fontFeatureSettings: "'ss01'" }}>
      {/* ------------------------------------------------------ header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 60,
          background: "var(--background)",
          borderBottom: "1px solid var(--foreground)",
        }}
      >
        <div
          className="font-mono"
          style={{
            margin: "0 auto",
            display: "flex",
            height: 52,
            maxWidth: 1080,
            alignItems: "center",
            gap: 16,
            padding: "0 32px",
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: ".12em",
          }}
        >
          <span style={{ fontWeight: 700 }}>lumagram</span>
          <span style={{ color: "var(--muted-foreground)" }}>/ luminary</span>
          <nav
            style={{
              marginLeft: "auto",
              display: "flex",
              gap: 22,
              color: "var(--muted-foreground)",
            }}
          >
            <Link className="ul" href="/docs">
              docs
            </Link>
          </nav>
          <Link
            href="/app"
            style={{
              borderBottom: "1px solid var(--primary)",
              fontWeight: 700,
              color: "var(--foreground)",
            }}
          >
            open studio →
          </Link>
        </div>
      </header>

      <section style={{ margin: "0 auto", maxWidth: 1080, padding: "0 32px" }}>
        {/* -------------------------------------------------- 00 · hero */}
        <div
          className="cv-b-rail"
          style={{ borderBottom: "1px solid var(--foreground)" }}
        >
          <Rail n="00" pad="56px 0 40px" />
          <div
            className="cv-b-body"
            style={{ paddingTop: 56, paddingBottom: 40 }}
          >
            <Reveal>
              <h1
                style={{
                  margin: 0,
                  maxWidth: "22ch",
                  fontSize: "clamp(44px,5.6vw,76px)",
                  fontWeight: 500,
                  lineHeight: 0.98,
                  letterSpacing: "-.04em",
                }}
              >
                Architecture diagrams, written not drawn.
              </h1>
            </Reveal>

            <Reveal delay={80} className="cv-b-hero-grid" style={{ marginTop: 38 }}>
              <p
                style={{
                  margin: 0,
                  fontSize: 17,
                  lineHeight: 1.65,
                  color: "var(--muted-foreground)",
                  maxWidth: "56ch",
                }}
              >
                A compiler for cloud architecture. Text in, laid-out diagram
                out — ELK layered routing, real nested VPCs and subnets, 6,700+
                official provider marks, PNG export at the size you see.
                Browser only. No account, no watermark, MIT.
              </p>
              <dl
                className="font-mono"
                style={{
                  margin: 0,
                  display: "grid",
                  gap: 0,
                  borderTop: "1px solid var(--cv-hair)",
                  fontSize: 11,
                }}
              >
                {SPECS.map((s) => (
                  <div
                    key={s.k}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      borderBottom: "1px solid var(--cv-hair)",
                      padding: "9px 0",
                    }}
                  >
                    <dt
                      style={{
                        color: "var(--muted-foreground)",
                        textTransform: "uppercase",
                        letterSpacing: ".08em",
                      }}
                    >
                      {s.k}
                    </dt>
                    <dd style={{ margin: 0, fontWeight: 700 }}>{s.v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal
              delay={140}
              style={{
                marginTop: 40,
                display: "flex",
                alignItems: "center",
                gap: 22,
                flexWrap: "wrap",
              }}
            >
              <PillB pad="17px 30px" />
              <span
                className="font-mono"
                style={{ fontSize: 11, color: "var(--muted-foreground)" }}
              >
                nothing to install
              </span>
            </Reveal>
          </div>
        </div>

        {/* ----------------------------------------------- 01 · compile */}
        <div
          className="cv-b-rail"
          style={{ borderBottom: "1px solid var(--foreground)" }}
        >
          <Rail n="01" sub="compile" pad="38px 0" />
          <div
            className="cv-b-body"
            style={{ paddingTop: 38, paddingBottom: 38 }}
          >
            <Reveal>
              <CompileDemo />
            </Reveal>
          </div>
        </div>

        {/* --------------------------------------------- 02 · reference */}
        <div
          id="b-ref"
          className="cv-b-rail"
          style={{
            borderBottom: "1px solid var(--foreground)",
            scrollMarginTop: 60,
          }}
        >
          <Rail n="02" sub="reference" pad="38px 0" />
          <div
            className="cv-b-body"
            style={{ paddingTop: 38, paddingBottom: 38 }}
          >
            <Reveal>
              <h2
                style={{
                  margin: 0,
                  maxWidth: "26ch",
                  fontSize: 38,
                  fontWeight: 500,
                  lineHeight: 1.06,
                  letterSpacing: "-.03em",
                }}
              >
                Three dialects. The parser figures out which one you pasted.
              </h2>
            </Reveal>
            <Reveal>
              <Link
                className="ul font-mono"
                href="/docs"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  marginTop: 14,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: ".09em",
                  color: "var(--foreground)",
                }}
              >
                full guide →
              </Link>
            </Reveal>
            <DialectExplorerB />
          </div>
        </div>

        {/* --------------------------------------------------- closing */}
        <div className="cv-b-rail">
          <div className="cv-b-railbar" />
          <div
            className="cv-b-body"
            style={{ paddingTop: 64, paddingBottom: 80 }}
          >
            <Reveal>
              <h2
                style={{
                  margin: 0,
                  maxWidth: "20ch",
                  fontSize: 56,
                  fontWeight: 500,
                  lineHeight: 1,
                  letterSpacing: "-.04em",
                }}
              >
                Open a tab. Type one arrow.
              </h2>
            </Reveal>
            <Reveal
              delay={80}
              style={{
                marginTop: 32,
                display: "flex",
                alignItems: "center",
                gap: 24,
                flexWrap: "wrap",
              }}
            >
              <PillB pad="19px 34px" />
              <span
                className="font-mono"
                style={{ fontSize: 11, color: "var(--muted-foreground)" }}
              >
                free · no sign-up · exports are yours
              </span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ footer */}
      <footer style={{ borderTop: "1px solid var(--foreground)" }}>
        <div
          className="font-mono"
          style={{
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            maxWidth: 1080,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            padding: "16px 32px",
            fontSize: 11,
            color: "var(--muted-foreground)",
          }}
        >
          <p style={{ margin: 0 }}>
            lumagram — a product of{" "}
            <a
              className="ul"
              href="https://luminary-dev.xyz"
              target="_blank"
              rel="noreferrer"
              style={{ color: "var(--foreground)" }}
            >
              Luminary
            </a>
            , a full-service digital studio · MIT
          </p>
          <span>luminary-dev.xyz</span>
        </div>
      </footer>
    </div>
  );
}
