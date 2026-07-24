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

function titleCase(s) {
  const KEEP = new Set(["AI", "ML", "API", "SQL", "IoT", "CDN", "DNS", "VPN", "GKE", "TPU", "OS", "IAM", "SDK", "VM", "HPC"]);
  return s
    .split(" ")
    .map((w) => (KEEP.has(w.toUpperCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function labelFor(provider, base) {
  if (provider === "brands") return brandsMeta[base]?.title ?? titleCase(base.replace(/[-_]+/g, " "));
  if (provider === "aws") return titleFromCamel(base).trim();
  const spaced = base.replace(/[-_]+/g, " ").trim();
  // title-case fully-lowercase names (gcp, azure docs/patterns, dev, shapes)
  return /[A-Z]/.test(spaced) ? spaced : titleCase(spaced);
}

// AWS's official resource set ships generic actors/objects (User, Email,
// Camera, Firewall…) — surface those as "general", not AWS.
const AWS_PREFIX = /^(AWS|Amazon|Elastic Load Balancing|ElasticLoadBalancing)/;

const PROVIDERS = ["aws", "azure", "gcp", "dev", "brands", "general"];
const entries = [];

for (const provider of PROVIDERS) {
  for (const file of walk(join(graphicsDir, provider))) {
    const rel = relative(graphicsDir, file).split("\\").join("/");
    if (rel.endsWith("_meta.json")) continue;
    const parts = rel.split("/");
    const base = parts[parts.length - 1].replace(/\.svg$/, "");
    let category = parts.length > 2 ? parts[1].replace(/[-_]+/g, " ") : provider;
    let effectiveProvider = provider;
    if (provider === "aws" && parts[1] === "resource" && !AWS_PREFIX.test(base)) {
      effectiveProvider = "general";
      category = "resources";
    }
    const entry = {
      p: rel, // path under /graphics
      l: labelFor(provider, base),
      v: effectiveProvider,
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
