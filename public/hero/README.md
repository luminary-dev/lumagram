# Hero backdrop plates

Six WebP plates (~124 KB total) used by
`src/components/cover/hero-backdrop.tsx`.

| file                  | role                                                    |
| --------------------- | ------------------------------------------------------- |
| `hero-light.webp`     | light, **base** — dim circuit, the resting state         |
| `hero-light-alt.webp` | light, **alt** — different traces lit, cycles with base  |
| `hero-light-lit.webp` | light, **lit** — whole board surging, mask-only          |
| `hero-dark.webp`      | dark, base                                               |
| `hero-dark-alt.webp`  | dark, alt                                                |
| `hero-dark-lit.webp`  | dark, lit                                                |

## How the "video" works

There is no video. Each theme has three **pixel-aligned** plates and the
interaction composites them:

- **resting** — base only; the page is completely still.
- **pointer enter** — a bright diagonal band of the `lit` plate sweeps across
  once (`@keyframes hero-surge`), announcing the effect.
- **while hovering** — a spotlight follows the cursor, revealing the `lit` plate
  through a radial mask, so the circuit energises wherever you point. The
  spotlight centre is a `@property`-registered custom property, so the browser
  interpolates it and the light *trails* the cursor rather than snapping — that
  lag is most of what sells it. Meanwhile `base` and `alt` cross-fade for drift.

The `lit` plate is far too loud to display statically; it only ever appears
through a mask. A blended radial `.hero-glow` pool rides along with it
(`multiply` in light, `screen` in dark) — without that the reveal is nearly
invisible in light theme, where the lit plate only recolours hairlines
against white.

Rules that must hold if you regenerate:

1. **The plates must share geometry.** `alt` and `lit` are produced with the
   image *edit* endpoint using the base plate as input — never regenerated from
   the prompt. A fresh generation shifts every line and the cross-fade becomes
   a cut. Measured: base↔alt mean per-pixel difference ~1–2/255 with only
   0.13% (light) / 0.49% (dark) of pixels changed. `lit` deliberately diverges
   more (the glow thickens every line) — edge overlap with base is 73% dark /
   59% light, which is fine for a masked reveal but would be too loose for a
   straight cross-fade.
2. **The left 40% must be identical between base and alt**, or the headline
   appears to flicker. Currently 0.00% of pixels differ in that region.

## Regenerating

Model: `gpt-image-2`, size `1536x1024`. `input_fidelity` is **not** supported on
this model — it is silently rejected, so alignment relies on the edit endpoint
plus an explicit "keep the geometry identical" instruction.

Export `OPENAI_API_KEY` from your environment — never commit it.

Frame 1, `POST /v1/images/generations`:

```
Ultra-minimal abstract technical background, extremely subtle and low contrast.
Clean off-white canvas, #FFFFFF fading to #F7F7F5.        <-- dark: deep charcoal #0B0B0D
Very thin hairline circuit-like traces in cool light grey #CBD5E1 travelling left to
right with crisp 90-degree right-angled bends, like an orthogonal graph layout or PCB
routing. A handful of small rounded-rectangle nodes sit at the junctions, rendered as
pale frosted glass tiles with soft diffuse shadows. Two or three individual traces glow
faintly in chartreuse #84CC16 at roughly 15% opacity - a whisper of accent, not a wash.
Soft pale grey depth-of-field blur far behind. Flat, precise, editorial, Swiss graphic
design sensibility, generous negative space.

Wide 16:10 landscape composition intended as a website hero background. The left 40% of
the frame must stay almost empty and uncluttered so headline text can sit over it
legibly; visual interest concentrated in the right half and toward the edges. Nothing
crosses the centre with high contrast. Absolutely no text, no letters, no numbers, no
words, no logos, no icons, no UI elements, no buttons, no people, no hands, no watermarks.
```

Dark variant swaps the canvas to `#0B0B0D`, traces to `#3F4652`, accent to
`#A3E635`, node tiles to dark smoked glass, and asks for "faint fibre-optic
light bleeding into the dark".

Frame 2, `POST /v1/images/edits` with frame 1 as `image`:

```
Keep the composition and geometry of this image EXACTLY as it is: every hairline trace,
every 90-degree bend, and every rounded-rectangle node tile must remain in precisely the
same position, at the same size, with the same neutral grey colour and the same
background. Change ONLY the lighting: move the glowing #A3E635 chartreuse accent onto a
DIFFERENT two or three traces than the ones currently lit, letting the previously lit
traces fade back to the same neutral grey as their neighbours. Add three or four small
bright #A3E635 pulse points sitting directly on the trace lines at new positions along
their length, each with a soft compact bloom, as if light is travelling through the
circuit. Keep the left 40% of the frame empty and unchanged. Do not move, add, or remove
any line, node, or shape. No text, no letters, no numbers, no logos, no icons.
```

Frame 3 (`lit`), also `POST /v1/images/edits` with the **base** plate as
`image` — prefixed with the same "keep the geometry" paragraph as frame 2:

```
Now power the whole circuit on. Every trace line glows in bright chartreuse #A3E635 with a
luminous core and a soft halo bleeding into the dark background. Every rounded-rectangle
node tile is lit from within, with a bright chartreuse rim on its edges and a gentle inner
glow. Scatter many small brilliant white-green pulse points along all the traces at
junctions and midpoints, each with a compact bloom. Add subtle volumetric light scatter and
a faint atmospheric haze around the densest cluster of traces. The effect should look like
an entire circuit board surging with energy - dramatic, radiant, high contrast against the
near-black background, while the traces themselves stay exactly where they were.
```

For the light `lit` plate, swap to `#84CC16` and add: "Keep the canvas itself
bright and clean — the glow must read clearly against a near-white background,
so favour saturated line colour and crisp bright pulse points over soft bloom."

Then convert PNG → WebP at quality 84. The source PNGs are ~1.2–1.8 MB and
compress ~97–99% because the artwork is mostly smooth gradient; check the dark
plates for banding after any quality change.
