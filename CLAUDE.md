# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

**Lumagram** — a diagram-as-code web app (Next.js 16 App Router + React 19 + TypeScript + shadcn/Base UI + Tailwind v4). Users write a small DSL (or Eraser.io / Mermaid syntax), or build visually, and export PNGs. Deployed on Vercel (git-integrated: pushes to `main` auto-deploy production at lumagram.luminary-dev.xyz).

Routes: `/` is the marketing cover page (`src/app/page.tsx` + `cover.css` + `src/components/cover/`, server component, must NOT import catalog.ts — it would pull the 640 KB manifest into the bundle); `/app` is the editor (`src/app/app/page.tsx`, one large client component).

## Commands

```bash
pnpm dev          # dev server
pnpm build        # production build (compile + typecheck) — run before committing
pnpm start        # serve production build
node scripts/build-manifest.mjs        # REQUIRED after adding/renaming icons in public/graphics
node scripts/build-dark-variants.mjs   # REQUIRED after adding icons (dark-mode variants in graphics/_dark)
pnpm check:catalog                     # verifies every CURATED path in catalog.ts exists (manifest + disk)
```

No test suite. Verification is `pnpm build` + headless-browser checks (python Playwright with `channel="chrome"`, serve on a port, drive the UI). Renames use an inline popover (`div.fixed input`), not window.prompt.

## Architecture (data flow)

text → `src/lib/parser.ts` (one parser, three dialects: native / Eraser attrs / Mermaid via first-statement `flowchart|graph` header; tracks source line per node/edge) → `buildFlow` in `src/app/app/page.tsx` (React Flow nodes/edges; also stamps round-trip metadata on `edge.data`: `seq`, `baseLabel`, `explicitColor`, `explicitDash`) → `src/lib/elk-layout.ts` (async ELK layered layout; routed edge points land in `edge.data.points`, label anchors in `edge.data.elkLabel`; dagre fallback in `src/lib/layout.ts`) → `src/components/diagram-canvas.tsx` renders.

Reverse direction: `src/lib/serialize.ts` turns nodes/edges back into DSL — used by "Capture canvas as text" and the auto-sync that runs after every manual canvas edit (`onManualChange` → effect in page.tsx). It returns `{ text, lines }` where `lines` maps node/edge ids to their emitted line so click-to-code stays accurate; unsafe labels (containing `:`, `,`, `>`, `--`, brackets) are emitted via the `[label: "…"]` attr form under a slug id.

Editor state rules (page.tsx):
- Theme flips and the Arrows/Style/Line/Boxes/Step-numbers controls restyle nodes/edges **in place** — never call `generate()` for a pure style change (it wipes manual canvas edits and positions).
- Drafts persist to `localStorage["lumagram:draft:v1"]` (debounced 400ms) and restore on mount.
- Undo/redo (`⌘Z`/`⇧⌘Z`) uses snapshot stacks in refs; DiagramCanvas calls `onBeforeChange` before structural edits so the parent can snapshot.
- `highlightLine` must NOT focus the textarea — focus stealing breaks Backspace-to-delete on the canvas.
- Layout lock (`locked` prop on DiagramCanvas, toggled via the toolbar button / `L` / the pane right-click menu, persisted in the draft): disables node drag, connect, delete, label-drag and the align toolbar — pan/zoom/select stay free.

Key invariants:
- **Parent nodes must precede children** in the React Flow node array (both layout engines emit pre-order).
- **Child node positions are parent-relative** (matches ELK output directly).
- Dragging a node **invalidates** its edges' precomputed ELK routes (they fall back to live smoothstep); handled in `handleNodesChange`.
- Single-click canvas actions are **delayed 230ms** so double-click (rename/icon-swap) can cancel them — don't remove `cancelPendingClick`.
- Edge/node gestures are target-aware: `isIconTarget(e)` (closest `img`) decides icon-picker vs rename.

## Icons

`public/graphics/<provider>/…` — aws, azure, gcp are the official vendor service icons via IcePanel's mirrors (aws-icons.com / az-icons.com / gcpicons.com; icons owned by the respective vendors), laid out as `<provider>/<Category>/<Name>.svg` (gcp ships flat, no category folders); dev (devicon), brands (simple-icons, brand-color-injected at copy time; colors too light for a white canvas become `#52525B`. Also holds vendor logos simple-icons lacks — security/zero-trust/identity vendors like Upwind, Wiz, Twingate, CrowdStrike — taken from each vendor's own site or Wikimedia Commons, plus a few from gilbarbara/logos, LobeHub icons and svgl; their titles live in `brands/_meta.json`. Keep fills as hex — the dark-variant script only reads hex colors), general (generic shapes under `general/shapes/`). The pre-IcePanel packs live on under `aws/legacy/{service,resource,category,group}/`, `azure/legacy/<category>/` and `gcp/legacy/` to fill gaps (Bedrock, VPC gateways, Transfer Family protocol variants, AWS Cloud/Account group marks…). build-manifest walks the legacy trees AFTER the new packs and **dedups by (provider, normalized label)** — first write wins, so a service in both sets only appears/resolves as its new-pack icon, and legacy entries rank after new ones in search; legacy `aws/legacy/resource/` files without an AWS/Amazon prefix are reclassified as provider `general` (generic actors/shapes). `src/lib/catalog.ts` merges the generated manifest (`icon-manifest.json`) with hand-curated aliases (CURATED — also defines the featured palette). Name resolution collapses to lowercase alphanumerics and strips vendor prefixes. Dark mode swaps entirely-dark icons to `graphics/_dark/` copies via `themedIcon()` (list in `dark-icons.json`).

To add icons: drop SVGs in the right folder, add curated aliases if nicknames matter, then run BOTH scripts above and `pnpm check:catalog` — a typo'd curated path silently falls back to the generic server icon. `resolveIconPath()` resolves graphics-relative path refs (`azure/databases/SQL-Server`) for lossless serialize round-trips; `searchCatalog` also matches aliases (k8s, s3…).

## Styling

Luminary brand (matches ../luminary-landing-page): Outfit + JetBrains Mono, lime accent `#84cc16` light / `#a3e635` dark, tokens defined as hex in `src/app/globals.css` (`:root` / `.dark`). Never hardcode colors in components — use the tokens. React Flow's own chrome (controls, minimap, group nodes, edge-label layer z-index, handle visibility) is overridden at the bottom of globals.css, mostly with `!important` because RF's stylesheet loads later in the bundle.

## Gotchas

- Base UI (not Radix) shadcn variant: `Select` `onValueChange` gives `unknown`; `SelectValue` renders the raw value — pass children for display text. Tooltip triggers use the `render` prop.
- `page.tsx` is one large client component holding all state; `generate()` is async (ELK) and reads options via `optsRef` to stay stable.
- html-to-image export requires plain `<img>` (not next/image) and no `:hover`-dependent UI; export background is resolved from computed styles.
- pnpm 11: build scripts must be allowed in `pnpm-workspace.yaml` (`allowBuilds`).
