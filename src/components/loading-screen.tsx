/**
 * Route-level loading screen, shared by /, /docs and /app.
 *
 * The animation is the product in miniature: three boxes appear and wire
 * themselves together, left to right, exactly like a diagram compiling. Pure
 * CSS — a loading state that pulls in JS to animate itself would be absurd —
 * and a server component, so it costs nothing at runtime.
 *
 * `role="status"` + the visually-hidden text mean a screen reader announces the
 * wait rather than sitting in silence.
 */
export function LoadingScreen({ label = "Loading" }: { label?: string }) {
  return (
    <div className="lg-load" role="status" aria-live="polite">
      <div className="lg-load-inner">
        <div className="lg-load-graph" aria-hidden="true">
          <span className="lg-load-node" />
          <span className="lg-load-link" />
          <span className="lg-load-node" />
          <span className="lg-load-link" />
          <span className="lg-load-node" />
        </div>

        <p className="lg-load-word" aria-hidden="true">
          Luminary<span>.</span>
        </p>
        <p className="lg-load-label" aria-hidden="true">
          {label}
        </p>
        <span className="lg-load-sr">{label}…</span>
      </div>
    </div>
  );
}
