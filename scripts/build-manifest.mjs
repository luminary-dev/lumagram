// Scans public/graphics and emits src/lib/icon-manifest.json.
// Re-run after adding icons: node scripts/build-manifest.mjs
//
// Two passes:
//   1. The current icon packs (IcePanel aws/azure/gcp sets, dev, brands,
//      general) — these define the canonical icon for every service.
//   2. The legacy packs under aws/legacy, azure/legacy and gcp/legacy —
//      the pre-IcePanel trees, restored to fill gaps in the new sets.
//
// Entries are deduplicated by (provider, normalized label) — normalization
// mirrors key()/stripVendor() in src/lib/catalog.ts (lowercase, strip
// non-alphanumerics, strip a leading aws/amazon/azure/microsoft/google/
// google cloud/gcp vendor prefix). First write wins, so new-pack icons always
// beat legacy ones (and a legacy icon duplicated across old category dirs is
// emitted once). Legacy entries land AFTER new-pack entries in the array, so
// search ranks the new packs first.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { existsSync } from "node:fs";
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

// ---------------------------------------------------------------------------
// Label derivation — current packs
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Label derivation — legacy packs (pre-IcePanel trees under <provider>/legacy)
// ---------------------------------------------------------------------------

// Brand names the camel-case splitter would otherwise mangle.
const BRAND_FIXES = [
  ["Elasti Cache", "ElastiCache"], ["Cloud Watch", "CloudWatch"],
  ["Cloud Front", "CloudFront"], ["Cloud Trail", "CloudTrail"],
  ["Dynamo DB", "DynamoDB"], ["Document DB", "DocumentDB"],
  ["Quick Sight", "QuickSight"], ["Open Search", "OpenSearch"],
  ["Sage Maker", "SageMaker"], ["App Sync", "AppSync"],
  ["Event Bridge", "EventBridge"], ["App Stream", "AppStream"],
  ["Code Build", "CodeBuild"], ["Code Pipeline", "CodePipeline"],
  ["Code Deploy", "CodeDeploy"], ["Code Commit", "CodeCommit"],
  ["Cloud Formation", "CloudFormation"], ["Cloud Shell", "CloudShell"],
  ["Cloud HSM", "CloudHSM"], ["Cloud Search", "CloudSearch"],
  ["Light Sail", "Lightsail"], ["App Flow", "AppFlow"],
  ["VPCNAT Gateway", "VPC NAT Gateway"], ["VPCInternet Gateway", "VPC Internet Gateway"],
  ["Mobileclient", "Mobile Client"], ["Git Hub", "GitHub"],
  ["Identityand", "Identity and"], ["andend", "and end"],
  ["Family AWSSFTP", "Family SFTP"], ["Family AWSFTPS", "Family FTPS"],
  ["Family AWSFTP", "Family FTP"], ["Family AWSAS 2", "Family AS2"],
  ["VPCVPN", "VPC VPN"], ["VPCNAT", "VPC NAT"], ["VPCVPC", "VPC VPC"],
];

function titleFromCamel(s) {
  let out = s
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
  for (const [broken, fixed] of BRAND_FIXES) out = out.replace(broken, fixed);
  return out;
}

function legacyLabelFor(provider, base) {
  if (provider === "aws") return titleFromCamel(base).trim(); // camel-case names
  const spaced = base.replace(/[-_]+/g, " ").trim();
  // title-case fully-lowercase names (gcp, azure docs/patterns)
  return /[A-Z]/.test(spaced) ? spaced : titleCase(spaced);
}

// AWS's official legacy resource set ships generic actors/objects (User,
// Email, Camera, Firewall…) — surface those as "general", not AWS.
const AWS_PREFIX = /^(AWS|Amazon|Elastic Load Balancing|ElasticLoadBalancing)/;

// ---------------------------------------------------------------------------
// Dedup key — mirrors key() + stripVendor() in src/lib/catalog.ts
// ---------------------------------------------------------------------------

function stripVendor(s) {
  return s.replace(/^(amazon|aws|azure|microsoft|google cloud|google|gcp)\s+/i, "");
}

const DEDUP_EXEMPT = new Set(["aws/legacy/resource/Users.svg"]);

function dedupKey(provider, label) {
  return `${provider}|${stripVendor(label).toLowerCase().replace(/[^a-z0-9]/g, "")}`;
}

// ---------------------------------------------------------------------------
// Pass 1: current packs (skipping the legacy/ subtrees)
// ---------------------------------------------------------------------------

const PROVIDERS = ["aws", "azure", "gcp", "dev", "brands", "general"];
const entries = [];
const seenKeys = new Set();
let newPackDeduped = 0;

for (const provider of PROVIDERS) {
  for (const file of walk(join(graphicsDir, provider))) {
    const rel = relative(graphicsDir, file).split("\\").join("/");
    if (rel.endsWith("_meta.json")) continue;
    const parts = rel.split("/");
    if (parts[1] === "legacy") continue; // legacy packs are pass 2
    const base = parts[parts.length - 1].replace(/\.svg$/, "");
    const category = parts.length > 2 ? parts[1].replace(/[-_]+/g, " ") : provider;
    const entry = {
      p: rel, // path under /graphics
      l: labelFor(provider, base),
      v: provider,
      c: category,
    };
    const k = dedupKey(entry.v, entry.l);
    if (seenKeys.has(k)) {
      newPackDeduped++;
      continue; // same icon shipped under several category dirs — keep the first
    }
    seenKeys.add(k);
    const aka = provider === "brands" ? brandsMeta[base]?.aka : undefined;
    if (aka?.length) entry.a = aka;
    entries.push(entry);
  }
}

// ---------------------------------------------------------------------------
// Pass 2: legacy packs — same providers so filters group them, emitted after
// the new packs so search ranks new first; skipped when the (provider, label)
// key already exists.
// ---------------------------------------------------------------------------

const LEGACY_PROVIDERS = ["aws", "azure", "gcp"];
const legacyStats = {};

for (const provider of LEGACY_PROVIDERS) {
  const legacyDir = join(graphicsDir, provider, "legacy");
  if (!existsSync(legacyDir)) continue;
  const stats = { kept: 0, deduped: 0 };
  legacyStats[provider] = stats;
  for (const file of walk(legacyDir)) {
    const rel = relative(graphicsDir, file).split("\\").join("/");
    const parts = rel.split("/"); // [provider, "legacy", (category,) file]
    const base = parts[parts.length - 1].replace(/\.svg$/, "");
    let category = parts.length > 3 ? parts[2].replace(/[-_]+/g, " ") : provider;
    let effectiveProvider = provider;
    if (provider === "aws" && parts[2] === "resource" && !AWS_PREFIX.test(base)) {
      effectiveProvider = "general";
      category = "resources";
    }
    const entry = {
      p: rel,
      l: legacyLabelFor(provider, base),
      v: effectiveProvider,
      c: category,
    };
    const k = dedupKey(entry.v, entry.l);
    // canonical curated targets that must survive even when a same-key shape
    // exists (e.g. the classic AWS "Users" actor vs the generic users shape)
    const exempt = DEDUP_EXEMPT.has(entry.p);
    if (seenKeys.has(k) && !exempt) {
      stats.deduped++;
      continue; // the new pack (or an earlier legacy entry) already covers it
    }
    seenKeys.add(k);
    stats.kept++;
    entries.push(entry);
  }
}

writeFileSync(join(root, "src", "lib", "icon-manifest.json"), JSON.stringify(entries));
console.log(`manifest: ${entries.length} entries (${newPackDeduped} new-pack duplicates collapsed)`);
for (const [provider, { kept, deduped }] of Object.entries(legacyStats)) {
  console.log(`legacy ${provider}: ${kept} kept, ${deduped} deduped`);
}
const byProvider = {};
for (const e of entries) byProvider[e.v] = (byProvider[e.v] ?? 0) + 1;
console.log(byProvider);
