# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

**Luminary Diagrams** — a diagram-as-code web app (Next.js 16 App Router + React 19 + TypeScript + shadcn/Base UI + Tailwind v4). Users write a small DSL (or Eraser.io / Mermaid syntax), or build visually, and export PNGs. Deployed on Vercel (git-integrated: pushes to `main` auto-deploy production at diagram-creator-alpha.vercel.app).

## Commands

```bash
pnpm dev          # dev server
pnpm build        # production build (compile + typecheck) — run before committing
pnpm start        # serve production build
node scripts/build-manifest.mjs        # REQUIRED after adding/renaming icons in public/graphics
node scripts/build-dark-variants.mjs   # REQUIRED after adding icons (dark-mode variants in graphics/_dark)
```

No test suite. Verification is `pnpm build` + headless-browser checks (python Playwright with `channel="chrome"`, serve on a port, drive the UI). Renames use an inline popover (`div.fixed input`), not window.prompt.

## Architecture (data flow)

text → `src/lib/parser.ts` (one parser, three dialects: native / Eraser attrs / Mermaid via `flowchart|graph` header; tracks source line per node/edge) → `buildFlow` in `src/app/page.tsx` (React Flow nodes/edges) → `src/lib/elk-layout.ts` (async ELK layered layout; routed edge points land in `edge.data.points`, label anchors in `edge.data.elkLabel`; dagre fallback in `src/lib/layout.ts`) → `src/components/diagram-canvas.tsx` renders.

Reverse direction: `src/lib/serialize.ts` turns nodes/edges back into DSL — used by "Capture canvas as text" and the auto-sync that runs after every manual canvas edit (`onManualChange` → effect in page.tsx).

Key invariants:
- **Parent nodes must precede children** in the React Flow node array (both layout engines emit pre-order).
- **Child node positions are parent-relative** (matches ELK output directly).
- Dragging a node **invalidates** its edges' precomputed ELK routes (they fall back to live smoothstep); handled in `handleNodesChange`.
- Single-click canvas actions are **delayed 230ms** so double-click (rename/icon-swap) can cancel them — don't remove `cancelPendingClick`.
- Edge/node gestures are target-aware: `isIconTarget(e)` (closest `img`) decides icon-picker vs rename.

## Icons

`public/graphics/<provider>/…` — aws (official asset package), azure, gcp, dev (devicon), brands (simple-icons, brand-color-injected at copy time), general (shapes + AWS generic resources). `src/lib/catalog.ts` merges a generated manifest (`icon-manifest.json`) with hand-curated aliases (CURATED — also defines the featured palette). Name resolution collapses to lowercase alphanumerics and strips vendor prefixes. Dark mode swaps entirely-dark icons to `graphics/_dark/` copies via `themedIcon()` (list in `dark-icons.json`).

To add icons: drop SVGs in the right folder, add curated aliases if nicknames matter, then run BOTH scripts above. Verify curated paths exist (grep paths in catalog.ts against the filesystem) — a typo silently falls back to the generic server icon.

## Styling

Luminary brand (matches ../luminary-landing-page): Outfit + JetBrains Mono, lime accent `#84cc16` light / `#a3e635` dark, tokens defined as hex in `src/app/globals.css` (`:root` / `.dark`). Never hardcode colors in components — use the tokens. React Flow's own chrome (controls, minimap, group nodes, edge-label layer z-index, handle visibility) is overridden at the bottom of globals.css, mostly with `!important` because RF's stylesheet loads later in the bundle.

## Gotchas

- Base UI (not Radix) shadcn variant: `Select` `onValueChange` gives `unknown`; `SelectValue` renders the raw value — pass children for display text. Tooltip triggers use the `render` prop.
- `page.tsx` is one large client component holding all state; `generate()` is async (ELK) and reads options via `optsRef` to stay stable.
- html-to-image export requires plain `<img>` (not next/image) and no `:hover`-dependent UI; export background is resolved from computed styles.
- pnpm 11: build scripts must be allowed in `pnpm-workspace.yaml` (`allowBuilds`).
