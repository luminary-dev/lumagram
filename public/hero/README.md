# Hero backdrop plates

Four WebP plates (~8–11 KB each, 44 KB total) used by
`src/components/cover/hero-backdrop.tsx`.

| file                  | role                                      |
| --------------------- | ----------------------------------------- |
| `hero-light.webp`     | light theme, frame 1 (default)            |
| `hero-light-alt.webp` | light theme, frame 2 (fades in on hover)  |
| `hero-dark.webp`      | dark theme, frame 1 (default)             |
| `hero-dark-alt.webp`  | dark theme, frame 2 (fades in on hover)   |

## How the "video" works

There is no video. Each theme has two **pixel-aligned** frames of the same
artwork; the alt frame lights a different set of traces and moves the pulse
points. Cross-fading between them on hover (`@keyframes hero-frame-cross`,
`alternate`) reads as light travelling through the circuit.

Two properties make this work, and both must hold if you regenerate:

1. **The frames must share geometry.** The alt frame is produced with the image
   *edit* endpoint using frame 1 as input — never regenerated from the prompt.
   A fresh generation shifts every line and the cross-fade becomes a cut.
   Measured on the current pair: mean per-pixel difference ~1–2/255, with only
   0.13% (light) / 0.49% (dark) of pixels changed at all.
2. **The left 40% must be identical between frames**, or the headline appears to
   flicker. Currently 0.00% of pixels differ in that region.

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

Then convert PNG → WebP at quality 84. The source PNGs are ~1.2–1.5 MB and
compress ~99% because the artwork is mostly smooth gradient; check the dark
plates for banding after any quality change.
