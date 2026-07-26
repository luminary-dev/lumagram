# Hero backdrop — exploded 3D diagram

Six transparent WebP layers (~140 KB per theme) used by
`src/components/cover/hero-backdrop.tsx`.

| file                       | depth tier | treatment                          |
| -------------------------- | ---------- | ---------------------------------- |
| `hero3d-light-back.webp`   | far        | 5px blur, 50% alpha                |
| `hero3d-light-mid.webp`    | subject    | sharp, full alpha                  |
| `hero3d-light-front.webp`  | near       | 14px blur, 60% alpha               |
| `hero3d-dark-back.webp`    | far        | as above                           |
| `hero3d-dark-mid.webp`     | subject    | as above                           |
| `hero3d-dark-front.webp`   | near       | as above                           |

## How the depth works

The layers are transparent PNG-style plates composited over the page
background, each translated at a different rate against the cursor (`16px` far,
`38px` subject, `74px` near) inside a `perspective: 1200px` container that also
tilts a few degrees. Parallax is what makes a still image read as dimensional.

Cursor position lands in `--px` / `--py` as a −0.5…0.5 offset from the hero
centre. Both are registered with `@property` so the browser interpolates them
and the layers drift rather than snap.

Only `scale` is transitioned on the subject layer. Transitioning `transform`
there as well would double-smooth it (the custom-property interpolation already
eases everything) and the subject would visibly lag the other two.

## Regenerating

**Model: `gpt-image-1`, not `gpt-image-2`.** `gpt-image-2` rejects
`background: "transparent"` outright ("Transparent background is not supported
for this model"), and transparency is the whole point here. Size `1536x1024`,
`output_format: png`, `quality: high` for the subject layer and `medium` for the
blurred ones.

Export `OPENAI_API_KEY` from your environment — never commit it.

### Three failure modes, all learned the hard way

1. **Don't say "glass."** Asking for glass or smoked-glass slabs on a
   transparent background makes the model knock out the card *faces* too — you
   get hollow wireframe outlines, not solid objects. Say **opaque satin-finish
   tile**, and add explicitly: "the card faces are OPAQUE and filled edge to
   edge with solid colour — NOT see-through, NOT glass, NOT translucent."
2. **Don't ask for blur.** A heavily out-of-focus layer on a transparent
   background came back **100% empty** — blurred low-alpha pixels are
   indistinguishable from background to the knockout. Generate every layer
   **sharp** and apply Gaussian blur in post.
3. **Don't trust the framing instruction.** The model drifts content into the
   left of the frame however firmly you forbid it, and that's where the headline
   sits. Placement is therefore done in post: crop to the alpha bbox, fit inside
   a per-tier target box, then multiply a left-edge ramp into alpha so anything
   reaching toward the headline dissolves rather than ending on a hard line.

### Subject-layer prompt

```
An exploded three-dimensional architecture diagram: six to eight rounded-rectangle cards of
varying sizes floating at different depths and angles in three-quarter perspective, connected
by smooth glossy tube-like ribbons with real volume that curve elegantly through the air
between them, like a network graph pulled apart in space. Sharp focus, strong sense of depth
and perspective, elegant staggered composition, clear separation between the cards. This is
the hero subject.

<MATERIAL>  Each card is a SOLID three-dimensional slab with real thickness and visible
bevelled side faces, like a satin-finish anodised aluminium tile 20mm thick. CRITICAL: the
card faces are OPAQUE and filled edge to edge with solid colour - they are NOT see-through,
NOT glass, NOT translucent, and you must never let the background show through a card. The
faces are filled solid gunmetal and graphite grey (#333A45 to #4A5361), clearly LIGHTER than
a black background so every card reads distinctly, with soft gradients across each face,
glossy specular highlights and subtle reflections. Delicate luminous chartreuse #A3E635 rim
light traces the edges. Connector ribbons glow softly in chartreuse. Moody cinematic product
lighting, photoreal 3D render, octane quality.

Only the empty space AROUND and BETWEEN the objects is transparent - the objects themselves
are fully opaque, solid and richly shaded, never hollow outlines or wireframes. No backdrop,
no floor, no ground plane, no environment. Wide landscape framing: place all objects in the
RIGHT HALF of the frame and leave the entire left 40% completely empty and transparent.
Absolutely no text, no letters, no numbers, no logos, no icons, no symbols, no UI - the card
faces are blank.
```

Light theme swaps the material to satin-finish ceramic, faces `#F2F4F7`–`#D8DEE6`,
chartreuse `#84CC16` on a few ribbons only, bright airy studio lighting.

The **far** layer asks for small distant cards, the **near** layer for just two
large cards cropped by the frame edge — both generated sharp, blurred in post.

### Post-processing

Crop to alpha bbox → fit inside the tier's target box (preserving aspect, so
nothing crops off the right edge) → Gaussian blur → scale alpha → composite onto
a 1536×1024 transparent canvas → multiply a left-edge ramp into alpha → save
WebP `quality=88, exact=True` (`exact` matters: without it WebP may discard
RGB values under transparent pixels and fringe the edges).

## History

The previous backdrop was a flat circuit-trace plate with a cursor spotlight
(commits `fd752a7` / `5541aec`). Those plates were removed when this replaced
them; recover them from git history if ever wanted.
