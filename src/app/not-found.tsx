import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/**
 * 404 — a diagram that didn't compile.
 *
 * Two nodes with a severed link between them: the visual language of the
 * product, turned into the "not found" state. Shares the aurora backdrop and
 * brand tokens with the rest of the site, so it reads as the same surface in
 * both themes. Pure CSS motif — no JS needed for a not-found page.
 */
export default function NotFound() {
  return (
    <main className="nf">
      <div className="aurora" aria-hidden="true">
        <span className="aurora-blob aurora-1" />
        <span className="aurora-blob aurora-2" />
        <span className="aurora-blob aurora-3" />
        <span className="aurora-blob aurora-4" />
      </div>

      <div className="nf-inner">
        <p className="nf-brand">
          Luminary<span>.</span>
        </p>

        {/* Severed graph: A → · ✕ · → B */}
        <div className="nf-graph" aria-hidden="true">
          <span className="nf-node" />
          <span className="nf-link nf-link-a" />
          <span className="nf-break">404</span>
          <span className="nf-link nf-link-b" />
          <span className="nf-node" />
        </div>

        <h1 className="nf-title">This node isn&apos;t on the canvas.</h1>
        <p className="nf-lede">
          The page you were after didn&apos;t compile — the link points nowhere.
          Head back to the studio, or check the docs for the syntax you need.
        </p>

        <div className="nf-actions">
          <Link className="nf-pill" href="/">
            <span className="nf-pill-fill" aria-hidden="true" />
            <span className="nf-pill-label">Back to home</span>
            <ArrowRight
              className="nf-pill-arrow"
              aria-hidden="true"
              style={{ width: 18, height: 18 }}
            />
          </Link>
          <Link className="nf-ghost" href="/docs">
            Read the docs
            <ArrowUpRight aria-hidden="true" style={{ width: 16, height: 16 }} />
          </Link>
        </div>
      </div>
    </main>
  );
}
