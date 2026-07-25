// Verifies every curated icon path referenced in src/lib/catalog.ts.
//
// A typo'd path in the CURATED table (or FALLBACK_ICON) silently falls back
// to the generic server icon at runtime, so this script checks each quoted
// graphics-relative path against BOTH the generated manifest
// (src/lib/icon-manifest.json) and the actual files under public/graphics/.
// FEATURED_PATHS is derived from CURATED in catalog.ts, so it is covered by
// the same set of paths.
//
// Run: pnpm check:catalog   (exits non-zero listing every miss)
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const catalogFile = join(root, "src", "lib", "catalog.ts");
const catalogSrc = readFileSync(catalogFile, "utf8");
const manifest = JSON.parse(readFileSync(join(root, "src", "lib", "icon-manifest.json"), "utf8"));
const manifestPaths = new Set(manifest.map((e) => e.p));

// Every quoted graphics-relative .svg path in catalog.ts — CURATED keys and
// FALLBACK_ICON ("/graphics/…" prefix tolerated). All live under a provider dir.
const PATH_RE = /"(?:\/graphics\/)?((?:aws|azure|gcp|dev|brands|general)\/[^"]+\.svg)"/g;
const paths = [...new Set([...catalogSrc.matchAll(PATH_RE)].map((m) => m[1]))];

if (paths.length === 0) {
  console.error("check-catalog: found no icon paths in src/lib/catalog.ts — the regex is stale.");
  process.exit(1);
}

const missing = [];
for (const p of paths) {
  const inManifest = manifestPaths.has(p);
  const onDisk = existsSync(join(root, "public", "graphics", p));
  if (!inManifest || !onDisk) {
    missing.push({ p, inManifest, onDisk });
  }
}

if (missing.length > 0) {
  console.error(`check-catalog: ${missing.length} broken path(s) in src/lib/catalog.ts:\n`);
  for (const { p, inManifest, onDisk } of missing) {
    const where = [!inManifest && "not in icon-manifest.json", !onDisk && "not on disk"]
      .filter(Boolean)
      .join(", ");
    console.error(`  ${p}  (${where})`);
  }
  console.error(
    "\nFix the path in the CURATED table (check public/graphics/), or re-run" +
      " `node scripts/build-manifest.mjs` if the file exists but the manifest is stale.",
  );
  process.exit(1);
}

console.log(
  `check-catalog: OK — ${paths.length} curated paths verified against the manifest (${manifestPaths.size} entries) and public/graphics/.`,
);
