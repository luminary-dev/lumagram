// Scans public/graphics and emits src/lib/icon-manifest.json.
// Re-run after adding icons: node scripts/build-manifest.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const graphicsDir = join(root, "public", "graphics");

const brandsMeta = JSON.parse(readFileSync(join(graphicsDir, "brands", "_meta.json"), "utf8"));

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (name.endsWith(".svg")) out.push(p);
  }
  return out;
}

function titleCase(s) {
  const KEEP = new Set(["AI", "ML", "API", "SQL", "IoT", "CDN", "DNS", "VPN", "GKE", "TPU", "OS", "IAM", "SDK", "VM", "HPC"]);
  return s
    .split(" ")
    .map((w) => (KEEP.has(w.toUpperCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function labelFor(provider, base) {
  if (provider === "brands") return brandsMeta[base]?.title ?? titleCase(base.replace(/[-_]+/g, " "));
  // aws/azure/gcp (IcePanel sets), dev and general all use separator-delimited
  // file names; case is already meaningful (EC2, CloudFront, BigQuery, …).
  const spaced = base
    .replace(/[-_]+/g, " ")
    .replace(/(\w)\(/g, "$1 (") // "Policies(WAF)" → "Policies (WAF)"
    .trim();
  // title-case fully-lowercase names (dev, shapes)
  return /[A-Z]/.test(spaced) ? spaced : titleCase(spaced);
}

const PROVIDERS = ["aws", "azure", "gcp", "dev", "brands", "general"];
const entries = [];

for (const provider of PROVIDERS) {
  for (const file of walk(join(graphicsDir, provider))) {
    const rel = relative(graphicsDir, file).split("\\").join("/");
    if (rel.endsWith("_meta.json")) continue;
    const parts = rel.split("/");
    const base = parts[parts.length - 1].replace(/\.svg$/, "");
    const category = parts.length > 2 ? parts[1].replace(/[-_]+/g, " ") : provider;
    const entry = {
      p: rel, // path under /graphics
      l: labelFor(provider, base),
      v: provider,
      c: category,
    };
    const aka = provider === "brands" ? brandsMeta[base]?.aka : undefined;
    if (aka?.length) entry.a = aka;
    entries.push(entry);
  }
}

writeFileSync(join(root, "src", "lib", "icon-manifest.json"), JSON.stringify(entries));
console.log(`manifest: ${entries.length} entries`);
const byProvider = {};
for (const e of entries) byProvider[e.v] = (byProvider[e.v] ?? 0) + 1;
console.log(byProvider);
