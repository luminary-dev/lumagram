// Generates dark-theme variants for icons that would vanish on a dark canvas.
// An icon qualifies when EVERY color in it is dark (multicolor logos are left
// alone). Variants land in public/graphics/_dark/<same path> and the list of
// qualifying paths in src/lib/dark-icons.json.
// Re-run after adding icons: node scripts/build-dark-variants.mjs
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const graphicsDir = join(root, "public", "graphics");
const darkDir = join(graphicsDir, "_dark");

const LIGHT = "#E7E7EA";
const HEX_RE = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;

function luminance(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "_dark") continue;
      out.push(...walk(p));
    } else if (name.endsWith(".svg")) out.push(p);
  }
  return out;
}

const darkIcons = [];
for (const file of walk(graphicsDir)) {
  const rel = relative(graphicsDir, file).split("\\").join("/");
  if (rel.startsWith("arrows/")) continue;
  const svg = readFileSync(file, "utf8");
  const hexes = [...new Set(svg.match(HEX_RE) ?? [])];

  let variant = null;
  if (hexes.length === 0) {
    // no explicit colors → renders default black; give the variant a light fill
    variant = svg.replace("<svg ", `<svg fill="${LIGHT}" `);
  } else if (hexes.every((h) => luminance(h) < 0.25)) {
    variant = svg;
    for (const h of hexes) variant = variant.split(h).join(LIGHT);
  }
  if (!variant) continue;

  const out = join(darkDir, rel);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, variant);
  darkIcons.push(rel);
}

writeFileSync(join(root, "src", "lib", "dark-icons.json"), JSON.stringify(darkIcons));
console.log(`dark variants: ${darkIcons.length}`);
const byTop = {};
for (const p of darkIcons) {
  const top = p.split("/")[0];
  byTop[top] = (byTop[top] ?? 0) + 1;
}
console.log(byTop);
