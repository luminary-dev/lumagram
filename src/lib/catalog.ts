import manifest from "./icon-manifest.json";
import darkIcons from "./dark-icons.json";

export interface CatalogEntry {
  label: string;
  icon: string; // absolute URL path
  provider: string;
  category: string;
}

interface ManifestEntry {
  p: string; // path under /graphics
  l: string; // label
  v: string; // provider
  c: string; // category
  a?: string[]; // extra aliases
}

const ENTRIES: CatalogEntry[] = (manifest as ManifestEntry[]).map((m) => ({
  label: m.l,
  icon: `/graphics/${m.p}`,
  provider: m.v,
  category: m.c,
}));

/** Collapse to lowercase alphanumerics: "Route 53" and "route53" match. */
function key(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function stripVendor(s: string): string {
  return s.replace(/^(amazon|aws|azure|microsoft|google cloud|google|gcp)\s+/i, "");
}

// Path (under /graphics) → entry, for curated alias registration.
const byPath = new Map<string, CatalogEntry>();
(manifest as ManifestEntry[]).forEach((m, i) => byPath.set(m.p, ENTRIES[i]));

/**
 * Hand-picked aliases for things people actually type. Registered with top
 * priority, before the generated alias index. Every path here (and thus
 * FEATURED_PATHS) is checked against the manifest and the filesystem by
 * `pnpm check:catalog` (scripts/check-catalog.mjs) — run it after editing.
 */
const CURATED: Array<[path: string, aliases: string[]]> = [
  // AWS
  ["aws/Compute/EC2.svg", ["ec2", "instance", "vm", "virtual machine aws"]],
  ["aws/Compute/Lambda.svg", ["lambda", "function", "serverless function"]],
  ["aws/Compute/Elastic-Beanstalk.svg", ["beanstalk", "elastic beanstalk"]],
  ["aws/Compute/EC2-Auto-Scaling.svg", ["autoscaling", "auto scaling", "asg"]],
  ["aws/Containers/Elastic-Container-Service.svg", ["ecs", "container service"]],
  ["aws/Containers/Elastic-Kubernetes-Service.svg", ["eks"]],
  ["aws/Compute/Fargate.svg", ["fargate"]],
  ["aws/Containers/Elastic-Container-Registry.svg", ["ecr", "container registry"]],
  ["aws/Storage/Simple-Storage-Service.svg", ["s3", "bucket", "object storage"]],
  ["aws/Storage/EFS.svg", ["efs", "elastic file system"]],
  ["aws/Storage/Elastic-Block-Store.svg", ["ebs", "block store"]],
  ["aws/Storage/Backup.svg", ["backup"]],
  ["aws/Storage/Simple-Storage-Service-Glacier.svg", ["glacier", "archive"]],
  ["aws/Database/RDS.svg", ["rds", "database", "db", "sql server", "relational database"]],
  ["aws/Database/DynamoDB.svg", ["dynamodb", "dynamo", "ddb"]],
  ["aws/Database/Aurora.svg", ["aurora"]],
  ["aws/Database/ElastiCache.svg", ["elasticache", "cache"]],
  ["aws/Database/DocumentDB.svg", ["documentdb", "docdb"]],
  ["aws/Networking-Content-Delivery/CloudFront.svg", ["cloudfront", "cdn"]],
  ["aws/Networking-Content-Delivery/Route-53.svg", ["route53", "route 53", "dns", "r53"]],
  ["aws/Networking-Content-Delivery/Elastic-Load-Balancing.svg", ["elb", "alb", "nlb", "load balancer", "application load balancer", "lb"]],
  ["aws/Networking-Content-Delivery/Virtual-Private-Cloud.svg", ["vpc", "virtual private cloud"]],
  ["aws/Networking-Content-Delivery/Direct-Connect.svg", ["direct connect", "dx"]],
  ["aws/Networking-Content-Delivery/Global-Accelerator.svg", ["global accelerator"]],
  ["aws/App-Integration/API-Gateway.svg", ["api gateway", "apigw", "api", "rest api"]],
  ["aws/App-Integration/Simple-Queue-Service.svg", ["sqs", "queue"]],
  ["aws/App-Integration/Simple-Notification-Service.svg", ["sns", "notification", "topic"]],
  ["aws/App-Integration/EventBridge.svg", ["eventbridge", "event bus", "events"]],
  ["aws/App-Integration/Step-Functions.svg", ["step functions", "state machine", "sfn"]],
  ["aws/App-Integration/AppSync.svg", ["appsync"]],
  ["aws/Security-Identity-Compliance/Identity-and-Access-Management.svg", ["iam", "identity"]],
  ["aws/Security-Identity-Compliance/Cognito.svg", ["cognito", "user pool"]],
  ["aws/Security-Identity-Compliance/Key-Management-Service.svg", ["kms", "key management", "encryption"]],
  ["aws/Security-Identity-Compliance/Secrets-Manager.svg", ["secrets manager", "secrets"]],
  ["aws/Security-Identity-Compliance/WAF.svg", ["waf", "web application firewall"]],
  ["aws/Security-Identity-Compliance/Shield.svg", ["shield", "ddos"]],
  ["aws/Security-Identity-Compliance/Certificate-Manager.svg", ["acm", "certificate", "tls", "ssl"]],
  ["aws/Management-Governance/CloudWatch.svg", ["cloudwatch", "cloudwatch alarm", "monitoring", "logs", "metrics", "alarms"]],
  ["aws/Management-Governance/CloudFormation.svg", ["cloudformation", "cfn"]],
  ["aws/Management-Governance/CloudTrail.svg", ["cloudtrail", "audit"]],
  ["aws/Management-Governance/Systems-Manager.svg", ["ssm", "systems manager", "parameter store"]],
  ["aws/Analytics/Kinesis.svg", ["kinesis", "data stream", "firehose"]],
  ["aws/Analytics/Athena.svg", ["athena"]],
  ["aws/Analytics/Redshift.svg", ["redshift", "data warehouse", "warehouse"]],
  ["aws/Analytics/Glue.svg", ["glue", "etl"]],
  ["aws/Analytics/EMR.svg", ["emr"]],
  ["aws/Analytics/OpenSearch-Service.svg", ["opensearch"]],
  ["aws/Analytics/QuickSight.svg", ["quicksight"]],
  ["aws/legacy/service/AmazonQuickSuite.svg", ["quick suite", "quicksuite"]],
  ["aws/Analytics/Managed-Streaming-for-Apache-Kafka.svg", ["msk"]],
  ["aws/Machine-Learning/SageMaker.svg", ["sagemaker", "ml"]],
  ["aws/legacy/service/AmazonBedrock.svg", ["bedrock", "llm", "genai"]],
  ["aws/Front-End-Web-Mobile/Amplify.svg", ["amplify"]],
  ["aws/Developer-Tools/CodePipeline.svg", ["codepipeline", "ci/cd", "cicd"]],
  ["aws/Developer-Tools/CodeBuild.svg", ["codebuild"]],
  ["aws/Developer-Tools/CodeDeploy.svg", ["codedeploy"]],
  ["aws/Management-Governance/Organizations.svg", ["organizations", "scp", "service control policy"]],
  ["aws/Business-Applications/Simple-Email-Service.svg", ["ses", "email service"]],
  // Protocol & server icons
  ["aws/Migration-Transfer/Transfer-Family.svg", ["transfer family", "aws transfer family"]],
  ["aws/legacy/resource/AWSTransferFamilyAWSSFTP.svg", ["sftp", "sftp server"]],
  ["aws/legacy/resource/AWSTransferFamilyAWSFTP.svg", ["ftp", "ftp server"]],
  ["aws/legacy/resource/AWSTransferFamilyAWSFTPS.svg", ["ftps"]],
  ["dev/ssh.svg", ["ssh", "ssh server"]],
  ["general/shapes/email.svg", ["mail", "email", "smtp", "smtp server", "mail server", "imap", "pop3", "mailbox", "inbox"]],
  ["general/shapes/four-servers.svg", ["servers", "server farm", "web server", "app server", "application server"]],
  ["dev/nginx.svg", ["nginx", "reverse proxy", "proxy"]],
  ["aws/Networking-Content-Delivery/Site-to-Site-VPN.svg", ["site to site vpn"]],
  ["aws/legacy/resource/AmazonVPCVPNGateway.svg", ["vpn", "vpn gateway", "vpn server"]],
  ["aws/legacy/resource/AmazonVPCVPNConnection.svg", ["vpn connection"]],
  ["brands/openvpn.svg", ["openvpn"]],
  ["aws/Security-Identity-Compliance/Network-Firewall.svg", ["network firewall"]],
  ["aws/legacy/resource/Firewall.svg", ["generic firewall"]],
  ["aws/legacy/group/Privatesubnet.svg", ["private subnet", "subnet private"]],
  ["aws/legacy/group/Publicsubnet.svg", ["public subnet", "subnet public"]],
  ["aws/Networking-Content-Delivery/PrivateLink.svg", ["privatelink"]],
  ["aws/legacy/resource/AmazonVPCEndpoints.svg", ["vpc endpoint", "vpc endpoints", "endpoint", "endpoints"]],
  ["aws/legacy/group/AWSCloud.svg", ["aws", "aws cloud"]],
  ["aws/legacy/group/AWSAccount.svg", ["aws account", "account"]],
  // Generic actors (general shapes)
  ["general/shapes/key.svg", ["key", "credentials", "api key", "token"]],
  ["general/shapes/documents01.svg", ["file", "file text", "document", "doc", "report", "summary"]],
  // the classic architecture-diagram person glyphs: end user + user group
  ["aws/legacy/resource/User.svg", ["user", "end user", "actor", "person", "customer", "visitor"]],
  ["aws/legacy/resource/Users.svg", ["users", "end users", "user group", "user groups", "team", "people", "customers", "clients", "audience"]],
  ["general/shapes/circle-user.svg", ["profile", "account user"]],
  ["general/shapes/monitor01.svg", ["client", "browser", "desktop", "web client", "monitor", "screen"]],
  ["dev/bash.svg", ["terminal", "shell", "cli", "console", "bash"]],
  ["general/shapes/globe.svg", ["internet", "www"]],
  ["general/shapes/phone01.svg", ["mobile", "phone", "mobile app", "ios app", "android app"]],
  ["general/shapes/server.svg", ["generic server", "on-prem", "on premise", "host"]],
  ["aws/legacy/resource/AmazonVPCInternetGateway.svg", ["internet gateway", "igw"]],
  ["aws/legacy/resource/AmazonVPCNATGateway.svg", ["nat", "nat gateway"]],
  // Azure
  ["azure/compute/Virtual-Machine.svg", ["azure vm", "azure virtual machine"]],
  ["azure/compute/Function-Apps.svg", ["azure functions", "azure function", "function app"]],
  ["azure/databases/Azure-Cosmos-DB.svg", ["cosmos", "cosmos db", "cosmosdb"]],
  ["azure/databases/Azure-SQL.svg", ["azure sql", "sql database"]],
  ["azure/storage/Storage-Accounts.svg", ["storage account", "blob storage", "blob"]],
  ["azure/compute/Kubernetes-Services.svg", ["aks", "azure kubernetes"]],
  ["azure/app-services/App-Services.svg", ["app service"]],
  ["azure/identity/Azure-Active-Directory.svg", ["azure ad", "active directory"]],
  ["azure/legacy/identity/Entra-ID-Protection.svg", ["entra", "entra id"]],
  ["azure/security/Key-Vaults.svg", ["key vault", "keyvault"]],
  ["azure/integration/Azure-Service-Bus.svg", ["service bus"]],
  ["azure/analytics/Event-Hubs.svg", ["event hub", "event hubs"]],
  ["azure/networking/Application-Gateways.svg", ["application gateway", "app gateway"]],
  ["azure/networking/Virtual-Networks.svg", ["vnet", "virtual network"]],
  ["azure/devops/Azure-DevOps.svg", ["azure devops"]],
  // GCP
  ["gcp/Compute-Engine.svg", ["gce", "compute engine"]],
  ["gcp/Google-Kubernetes-Engine.svg", ["gke", "kubernetes engine"]],
  ["gcp/Cloud-Run.svg", ["cloud run"]],
  ["gcp/Cloud-Functions.svg", ["cloud functions", "cloud function"]],
  ["gcp/BigQuery.svg", ["bigquery", "bq"]],
  ["gcp/Cloud-Storage.svg", ["gcs", "cloud storage"]],
  ["gcp/PubSub.svg", ["pubsub", "pub/sub", "pub sub"]],
  ["gcp/Cloud-SQL.svg", ["cloud sql"]],
  ["gcp/Cloud-Spanner.svg", ["spanner"]],
  ["gcp/Firestore.svg", ["firestore"]],
  ["gcp/Bigtable.svg", ["bigtable"]],
  ["gcp/Dataflow.svg", ["dataflow"]],
  ["gcp/Vertex-AI.svg", ["vertex ai", "vertex"]],
  ["gcp/Cloud-CDN.svg", ["cloud cdn"]],
  ["gcp/Cloud-Load-Balancing.svg", ["cloud load balancing", "gclb"]],
  ["gcp/Looker.svg", ["looker", "looker studio", "gcp looker"]],
  // Dev tools & databases
  ["dev/kubernetes.svg", ["kubernetes", "k8s"]],
  ["dev/docker.svg", ["docker", "container"]],
  ["dev/postgresql.svg", ["postgres", "postgresql", "pg"]],
  ["dev/mysql.svg", ["mysql"]],
  ["dev/mariadb.svg", ["mariadb"]],
  ["dev/mongodb.svg", ["mongodb", "mongo"]],
  ["dev/redis.svg", ["redis"]],
  ["dev/apachekafka.svg", ["kafka", "apache kafka"]],
  ["dev/elasticsearch.svg", ["elasticsearch", "elastic"]],
  ["dev/rabbitmq.svg", ["rabbitmq", "rabbit"]],
  ["dev/sqlite.svg", ["sqlite"]],
  ["dev/cassandra.svg", ["cassandra"]],
  ["dev/clickhouse.svg", ["clickhouse"]],
  ["dev/git.svg", ["git"]],
  ["dev/gitlab.svg", ["gitlab"]],
  ["dev/bitbucket.svg", ["bitbucket"]],
  ["dev/cloudflare.svg", ["cloudflare"]],
  ["dev/firebase.svg", ["firebase"]],
  ["dev/supabase.svg", ["supabase"]],
  ["dev/vercel.svg", ["vercel"]],
  ["dev/netlify.svg", ["netlify"]],
  ["dev/nginx.svg", ["nginx"]],
  ["dev/react.svg", ["react"]],
  ["dev/nextjs.svg", ["nextjs", "next.js", "next"]],
  ["dev/nodejs.svg", ["node", "nodejs", "node.js"]],
  ["dev/python.svg", ["python"]],
  ["dev/typescript.svg", ["typescript", "ts"]],
  ["dev/graphql.svg", ["graphql"]],
  ["dev/prometheus.svg", ["prometheus"]],
  ["dev/grafana.svg", ["grafana"]],
  ["dev/jenkins.svg", ["jenkins"]],
  ["dev/terraform.svg", ["terraform"]],
  ["dev/ansible.svg", ["ansible"]],
  ["dev/slack.svg", ["slack"]],
  // Brands / socials / auth / third-party
  ["brands/github.svg", ["github", "gh"]],
  ["brands/githubactions.svg", ["github actions", "actions"]],
  ["brands/auth0.svg", ["auth0"]],
  ["brands/okta.svg", ["okta"]],
  ["brands/clerk.svg", ["clerk"]],
  ["brands/stripe.svg", ["stripe", "payments"]],
  ["brands/paypal.svg", ["paypal"]],
  ["dev/twilio.svg", ["twilio", "sms"]],
  ["brands/sendgrid.svg", ["sendgrid"]],
  ["brands/discord.svg", ["discord"]],
  ["brands/x.svg", ["x", "twitter"]],
  ["brands/facebook.svg", ["facebook", "fb"]],
  ["brands/instagram.svg", ["instagram", "ig"]],
  ["dev/linkedin.svg", ["linkedin"]],
  ["brands/youtube.svg", ["youtube"]],
  ["brands/whatsapp.svg", ["whatsapp"]],
  ["brands/telegram.svg", ["telegram"]],
  ["brands/openai.svg", ["openai", "gpt", "chatgpt"]],
  ["brands/anthropic.svg", ["anthropic"]],
  ["brands/claude.svg", ["claude"]],
  ["brands/googlegemini.svg", ["gemini", "google gemini"]],
  ["brands/githubcopilot.svg", ["copilot", "github copilot"]],
  ["brands/mistralai.svg", ["mistral", "mistral ai"]],
  ["brands/huggingface.svg", ["huggingface", "hugging face", "hf"]],
  ["brands/deepseek.svg", ["deepseek"]],
  ["brands/perplexity.svg", ["perplexity"]],
  ["brands/ollama.svg", ["ollama"]],
  ["brands/langchain.svg", ["langchain"]],
  ["brands/qwen.svg", ["qwen"]],
  ["brands/kimi.svg", ["kimi"]],
  ["brands/nvidia.svg", ["nvidia", "cuda"]],
  ["brands/meta.svg", ["meta", "llama"]],
  ["brands/cursor.svg", ["cursor"]],
  ["brands/n8n.svg", ["n8n"]],
  ["brands/zapier.svg", ["zapier"]],
  ["brands/v0.svg", ["v0"]],
  ["brands/googleauthenticator.svg", ["mfa", "authenticator"]],
  // AI / ML
  ["dev/pytorch.svg", ["pytorch", "torch"]],
  ["dev/tensorflow.svg", ["tensorflow", "tf"]],
  ["dev/keras.svg", ["keras"]],
  ["dev/scikitlearn.svg", ["scikit-learn", "sklearn"]],
  ["dev/pandas.svg", ["pandas"]],
  ["dev/numpy.svg", ["numpy"]],
  ["dev/jupyter.svg", ["jupyter", "notebook"]],
  ["brands/mlflow.svg", ["mlflow"]],
  ["dev/kubeflow.svg", ["kubeflow"]],
  ["brands/weightsandbiases.svg", ["wandb", "weights and biases"]],
  ["brands/pinecone.svg", ["pinecone", "vector db", "vector database"]],
  ["brands/qdrant.svg", ["qdrant"]],
  ["brands/milvus.svg", ["milvus"]],
  ["brands/chromadb.svg", ["chroma", "chromadb"]],
  ["brands/midjourney.svg", ["midjourney"]],
  ["brands/stabilityai.svg", ["stability ai", "stable diffusion"]],
  ["brands/grok.svg", ["grok", "xai"]],
  // Databases & ORMs
  ["dev/neo4j.svg", ["neo4j", "graph database"]],
  ["dev/influxdb.svg", ["influxdb", "time series db"]],
  ["dev/couchdb.svg", ["couchdb"]],
  ["brands/planetscale.svg", ["planetscale"]],
  ["dev/duckdb.svg", ["duckdb"]],
  ["dev/prisma.svg", ["prisma", "orm"]],
  ["brands/drizzle.svg", ["drizzle"]],
  // Frontend & mobile
  ["dev/vuejs.svg", ["vue", "vuejs", "vue.js"]],
  ["dev/angular.svg", ["angular"]],
  ["dev/svelte.svg", ["svelte", "sveltekit"]],
  ["dev/nuxt.svg", ["nuxt"]],
  ["dev/vite.svg", ["vite"]],
  ["dev/tailwindcss.svg", ["tailwind", "tailwindcss"]],
  ["dev/astro.svg", ["astro"]],
  ["dev/remix.svg", ["remix"]],
  ["dev/flutter.svg", ["flutter"]],
  ["dev/swift.svg", ["swift", "ios"]],
  ["dev/kotlin.svg", ["kotlin"]],
  ["dev/android.svg", ["android"]],
  ["dev/electron.svg", ["electron"]],
  // Auth & security
  ["brands/keycloak.svg", ["keycloak"]],
  ["dev/vault.svg", ["vault", "hashicorp vault", "secrets vault"]],
  ["brands/snyk.svg", ["snyk"]],
  ["brands/letsencrypt.svg", ["letsencrypt", "lets encrypt"]],
  ["brands/wireguard.svg", ["wireguard"]],
  ["brands/tailscale.svg", ["tailscale"]],
  ["brands/jsonwebtokens.svg", ["jwt", "json web token"]],
  ["brands/openid.svg", ["openid", "oidc", "sso"]],
  // Cloud security, zero trust & identity vendors
  ["brands/upwind.svg", ["upwind", "cnapp"]],
  ["brands/wiz.svg", ["wiz", "wiz.io", "cspm"]],
  ["brands/crowdstrike.svg", ["crowdstrike", "falcon", "edr"]],
  ["brands/sentinelone.svg", ["sentinelone", "s1"]],
  ["brands/paloaltonetworks.svg", ["palo alto", "palo alto networks", "prisma cloud", "prisma access"]],
  ["brands/orcasecurity.svg", ["orca", "orca security"]],
  ["brands/twingate.svg", ["twingate", "ztna", "zero trust"]],
  ["brands/zscaler.svg", ["zscaler", "zia", "zpa"]],
  ["brands/netskope.svg", ["netskope", "sase", "casb"]],
  ["brands/cloudflare.svg", ["cloudflare", "cloudflare zero trust", "cloudflare tunnel"]],
  ["brands/duo.svg", ["duo", "cisco duo", "duo security"]],
  ["brands/pingidentity.svg", ["ping identity", "pingfederate", "pingone"]],
  ["brands/cyberark.svg", ["cyberark", "pam"]],
  ["brands/doppler.svg", ["doppler", "secrets manager doppler"]],
  // Infra, messaging & orchestration
  ["dev/nats.svg", ["nats"]],
  ["brands/apachepulsar.svg", ["pulsar", "apache pulsar"]],
  ["brands/celery.svg", ["celery", "task queue"]],
  ["brands/temporal.svg", ["temporal", "workflow engine"]],
  ["dev/apacheairflow.svg", ["airflow", "apache airflow"]],
  ["brands/argo.svg", ["argo", "argocd"]],
  ["dev/helm.svg", ["helm"]],
  ["brands/istio.svg", ["istio", "service mesh"]],
  ["dev/consul.svg", ["consul"]],
  ["brands/etcd.svg", ["etcd"]],
  ["brands/minio.svg", ["minio"]],
  ["brands/datadog.svg", ["datadog"]],
  ["brands/sentry.svg", ["sentry"]],
  ["brands/snowflake.svg", ["snowflake"]],
  ["brands/databricks.svg", ["databricks"]],
  ["brands/shopify.svg", ["shopify"]],
  ["dev/salesforce.svg", ["salesforce"]],
];

// Alias index. Registration order defines priority — first write wins.
const index = new Map<string, CatalogEntry>();

function register(alias: string, entry: CatalogEntry) {
  const k = key(alias);
  if (k.length === 0) return;
  if (!index.has(k)) index.set(k, entry);
}

for (const [path, aliases] of CURATED) {
  const entry = byPath.get(path);
  if (!entry) continue; // broken paths are caught by `pnpm check:catalog` (scripts/check-catalog.mjs)
  for (const a of aliases) register(a, entry);
}

const PROVIDER_ORDER = ["aws", "azure", "gcp", "general", "brands", "dev"];
for (const provider of PROVIDER_ORDER) {
  for (const entry of ENTRIES) {
    if (entry.provider !== provider) continue;
    register(entry.label, entry);
    register(stripVendor(entry.label), entry);
  }
}
// Extra aka aliases last (they can be quirky)
(manifest as ManifestEntry[]).forEach((m, i) => {
  for (const a of m.a ?? []) register(a, ENTRIES[i]);
});

/** Resolve free-form text to a catalog entry. */
export function resolveService(raw: string): CatalogEntry | undefined {
  const k1 = key(raw);
  if (index.has(k1)) return index.get(k1);
  const k2 = key(stripVendor(raw.trim()));
  if (index.has(k2)) return index.get(k2);
  // longest alias fully contained in the text
  let best: CatalogEntry | undefined;
  let bestLen = 0;
  for (const [alias, entry] of index) {
    if (alias.length < 4 || alias.length <= bestLen) continue;
    if (k1.includes(alias)) {
      best = entry;
      bestLen = alias.length;
    }
  }
  return best;
}

// Normalized path → entry, built lazily on first resolveIconPath call.
// Keys: lowercased extension-less path, dir + collapsed basename key, and
// dir + basename key with the vendor prefix stripped (AWSLambda → lambda).
let pathIndex: Map<string, CatalogEntry> | undefined;
const VENDOR_KEY_RE = /^(?:aws|amazon|azure|microsoft|googlecloud|google|gcp)/;
function buildPathIndex(): Map<string, CatalogEntry> {
  const idx = new Map<string, CatalogEntry>();
  const add = (k: string, e: CatalogEntry) => {
    if (k && !idx.has(k)) idx.set(k, e);
  };
  (manifest as ManifestEntry[]).forEach((m, i) => {
    const entry = ENTRIES[i];
    const noExt = m.p.replace(/\.svg$/, "");
    const slash = noExt.lastIndexOf("/");
    const dir = noExt.slice(0, slash + 1).toLowerCase();
    const base = noExt.slice(slash + 1);
    add(noExt.toLowerCase(), entry);
    const bk = key(base);
    add(dir + bk, entry);
    add(dir + bk.replace(VENDOR_KEY_RE, ""), entry);
  });
  return idx;
}

/**
 * Resolve a graphics-relative path reference — e.g. `azure/databases/SQL-Server`,
 * `aws/Compute/Lambda.svg` or `/graphics/dev/kubernetes.svg` — to its catalog
 * entry. Exact manifest-path match first, then a normalized match that is
 * case/punctuation-insensitive and tolerates a missing vendor prefix in the
 * basename (`aws/Compute/AWS-Lambda` → Lambda.svg). Used by the
 * serializer/parser for lossless icon round-trips.
 */
export function resolveIconPath(ref: string): CatalogEntry | undefined {
  const clean = ref
    .trim()
    .replace(/^\/+/, "")
    .replace(/^graphics\//, "")
    .replace(/\.svg$/i, "");
  if (!clean.includes("/")) return undefined;
  const exact = byPath.get(`${clean}.svg`);
  if (exact) return exact;
  pathIndex ??= buildPathIndex();
  const lower = clean.toLowerCase();
  const hit = pathIndex.get(lower);
  if (hit) return hit;
  const slash = lower.lastIndexOf("/");
  const dir = lower.slice(0, slash + 1);
  const bk = key(lower.slice(slash + 1));
  return pathIndex.get(dir + bk) ?? pathIndex.get(dir + bk.replace(VENDOR_KEY_RE, ""));
}

/**
 * Search for the palette, scoped by provider and type. Consults the alias
 * index first (exact alias match, then alias-prefix matches, in registration
 * priority order — curated before generated), so shorthand like "k8s", "s3"
 * or "gh" finds icons even when the label doesn't contain the query. Label
 * prefix/substring matches follow, deduplicated by icon path.
 */
export function searchCatalog(
  query: string,
  limit = 200,
  provider = "all",
  category = "all",
): { entries: CatalogEntry[]; total: number } {
  const q = query.trim().toLowerCase();
  let scoped = provider === "all" ? ENTRIES : ENTRIES.filter((e) => e.provider === provider);
  if (category !== "all") scoped = scoped.filter((e) => entryMatchesCategory(e, category));
  if (!q) return { entries: scoped.slice(0, limit), total: scoped.length };

  const inScope = (e: CatalogEntry) =>
    (provider === "all" || e.provider === provider) &&
    (category === "all" || entryMatchesCategory(e, category));

  // Alias hits, highest priority. The index Map's insertion order is the
  // priority order (curated → labels → aka), so a single pass keeps it.
  const seen = new Set<string>();
  const aliasHits: CatalogEntry[] = [];
  const pushAlias = (e: CatalogEntry | undefined) => {
    if (e && !seen.has(e.icon) && inScope(e)) {
      seen.add(e.icon);
      aliasHits.push(e);
    }
  };
  const qk = key(q);
  if (qk) {
    pushAlias(index.get(qk)); // exact alias match first
    for (const [alias, entry] of index) {
      if (alias !== qk && alias.startsWith(qk)) pushAlias(entry);
    }
  }

  const starts: CatalogEntry[] = [];
  const contains: CatalogEntry[] = [];
  for (const entry of scoped) {
    if (seen.has(entry.icon)) continue; // already surfaced via alias
    const l = entry.label.toLowerCase();
    if (l.startsWith(q)) starts.push(entry);
    else if (l.includes(q)) contains.push(entry);
  }
  const all = [...aliasHits, ...starts, ...contains];
  return { entries: all.slice(0, limit), total: all.length };
}

export const CATALOG = ENTRIES;
export const PROVIDER_LABELS: Record<string, string> = {
  ai: "AI",
  aws: "AWS",
  azure: "Azure",
  gcp: "Google Cloud",
  general: "General & Shapes",
  dev: "Dev Tools",
  brands: "Brands & SaaS",
};
export const PROVIDER_FILTERS = ["all", "aws", "azure", "gcp", "general", "dev", "brands"] as const;

// Cross-provider AI lens: OpenAI/Claude/Gemini-style brands plus each cloud's AI/ML services.
const AI_RE = /openai|claude|anthropic|gemini|copilot|hugging ?face|mistral|deepseek|perplexity|ollama|midjourney|stability|langchain|llama|groq|cohere|nvidia|qwen|kimi|bedrock|sagemaker|vertex|automl|dialogflow|cognitive|bot service|machine learning|artificial intelligence|neural|deep ?learning|genai|generative|chatgpt|gpt|augmented ai|comprehend|rekognition|polly|textract|transcribe|translate|lex\b|kendra|personalize|forecast|deepracer|openrouter|replicate|together ai|fireworks|coreweave|runpod|langfuse|langsmith|helicone|weaviate|zilliz|pytorch|tensorflow|keras|jupyter|mlflow|kubeflow|pinecone|qdrant|milvus|chroma|\bai\b|\bml\b/i;
export const isAIEntry = (e: CatalogEntry) => AI_RE.test(e.label);

/** Cross-provider type lenses for the palette — matched against label + category. */
export const CATEGORY_FILTERS: Array<{ key: string; label: string; re: RegExp }> = [
  { key: "ai", label: "AI / ML", re: AI_RE },
  {
    key: "database",
    label: "Databases",
    re: /postgres|mysql|maria ?db|mongo|redis|sqlite|cassandra|clickhouse|dynamo|cosmos|firestore|bigtable|spanner|neo4j|influx|couch|duckdb|oracle|\bsql\b|database|\bdb\b|\brds\b|aurora|elasticache|memcached|snowflake|redshift|bigquery|planetscale|supabase|prisma|drizzle|documentdb|timestream|neptune|memorystore|alloydb/i,
  },
  {
    key: "compute",
    label: "Compute",
    re: /\bec2\b|lambda|function|compute|virtual machine|\bvms?\b|fargate|\bbatch\b|app service|cloud run|beanstalk|lightsail|app engine|server(?!less framework)|instance|autoscal|parallel/i,
  },
  {
    key: "containers",
    label: "Containers",
    re: /kubernetes|\bk8s\b|docker|container|\becs\b|\beks\b|\baks\b|\bgke\b|helm|istio|openshift|rancher|podman|registry|anthos|nomad/i,
  },
  {
    key: "network",
    label: "Networking",
    re: /\bvpc\b|vnet|\bdns\b|route ?53|load balanc|\bcdn\b|cloudfront|gateway|vpn|subnet|network|traffic|proxy|nginx|envoy|front door|express ?route|direct connect|peering|\belb\b|\balb\b|interconnect/i,
  },
  {
    key: "storage",
    label: "Storage",
    re: /\bs3\b|storage|bucket|blob|\befs\b|\bebs\b|disk|file(?! ?maker)|backup|glacier|archive|minio|\bfsx\b|snapshot|netapp|filestore/i,
  },
  {
    key: "security",
    label: "Auth & Security",
    re: /\bauth|iam\b|identity|cognito|okta|clerk|keycloak|oauth|openid|\bsso\b|\bjwt\b|security|secret|vault|\bkms\b|encrypt|certificate|shield|guard ?duty|detective|inspector|snyk|firewall|\bwaf\b|sentinel|defender|entra|active directory|macie|1password|bitwarden|wireguard|tailscale|lets ?encrypt|upwind|twingate|\bwiz\b|crowdstrike|zscaler|sentinelone|netskope|orca|aqua ?security|sysdig|tenable|qualys|rapid7|semgrep|gitguardian|veracode|checkmarx|sonar ?(qube|cloud)|\bmend\b|check point|fortinet|palo alto|cyberark|sailpoint|beyondtrust|delinea|tanium|axonius|armis|huntress|varonis|vectra|\bisland\b|forcepoint|proofpoint|mimecast|knowbe4|endor ?labs|aikido|\bsocket\b(?!\.io)|sentra|cyera|wazuh|\btines\b|vanta|secureframe|jamf|netbird|pomerium|teleport|ping ?identity|\bduo\b|jumpcloud|onelogin|descope|frontegg|kinde|stytch|workos|supertokens|authzed|openfga|doppler|akeyless|kubescape|sigstore|osquery/i,
  },
  {
    key: "messaging",
    label: "Messaging & Events",
    re: /queue|\bsqs\b|\bsns\b|kafka|rabbit|pulsar|\bnats\b|event|pub ?sub|service bus|kinesis|stream|\bmq\b|celery|firehose|eventbridge|notification|confluent|redpanda/i,
  },
  {
    key: "devops",
    label: "DevOps & CI",
    re: /github|gitlab|\bgit\b|bitbucket|jenkins|circleci|travis|pipeline|codebuild|codedeploy|codecommit|actions|argo|terraform|ansible|puppet|chef|cloudformation|pulumi|devops|deploy|vercel|netlify|heroku|artifact|spacelift|env0|harness|crossplane|launchdarkly/i,
  },
  {
    key: "monitoring",
    label: "Monitoring",
    re: /cloudwatch|monitor|grafana|prometheus|datadog|sentry|\blogs?\b|trace|alarm|observab|new ?relic|splunk|elastic|opentelemetry|pagerduty|uptime|health|x-?ray|application insights|honeycomb|logz|coralogix|cribl|groundcover|incident\.io|rootly|firehydrant|sysdig|dynatrace|langfuse|langsmith|helicone/i,
  },
  {
    key: "frontend",
    label: "Frontend & Mobile",
    re: /react|vue|angular|svelte|next ?js|nuxt|vite|tailwind|astro|remix|flutter|swift|kotlin|android|\bios\b|electron|mobile|amplify|expo|ionic|html|css|javascript|typescript/i,
  },
  {
    key: "analytics",
    label: "Analytics & Data",
    re: /athena|glue|\bemr\b|databricks|spark|hadoop|airflow|dataflow|dataproc|bigquery|redshift|analytics|quicksight|tableau|looker|power ?bi|\betl\b|warehouse|data ?(lake|set|hub|brew|sync)|synapse|fabric|metabase|fivetran|\bdbt\b|\bsegment\b|amplitude|hightouch|statsig|launchdarkly/i,
  },
  {
    key: "social",
    label: "Social & Comms",
    re: /twitter|\bx\b|facebook|instagram|linkedin|youtube|tiktok|discord|slack|telegram|whatsapp|teams|zoom|gmail|mail|\bses\b|sendgrid|twilio|intercom|messenger|reddit|snapchat|chime/i,
  },
  {
    key: "payments",
    label: "Payments",
    re: /stripe|paypal|payment|billing|checkout|square|razorpay|wise\b|visa|mastercard|amex|klarna|shopify|commerce|invoice|sumup|postmark/i,
  },
];

const categoryByKey = new Map(CATEGORY_FILTERS.map((c) => [c.key, c]));
export function entryMatchesCategory(e: CatalogEntry, key: string): boolean {
  if (key === "all") return true;
  const cat = categoryByKey.get(key);
  if (!cat) return true;
  return cat.re.test(e.label) || cat.re.test(e.category);
}
export const FALLBACK_ICON = "/graphics/general/shapes/server.svg";

// Icons that are entirely dark-colored have light variants under /graphics/_dark
// (generated by scripts/build-dark-variants.mjs) so they stay visible in dark mode.
const darkVariantSet = new Set(darkIcons as string[]);
export function themedIcon(icon: string, isDark: boolean): string {
  if (!isDark) return icon;
  const rel = icon.replace(/^\/graphics\//, "");
  return darkVariantSet.has(rel) ? `/graphics/_dark/${rel}` : icon;
}

/** Popular entries shown in the palette before searching. */
export const FEATURED_PATHS = [...new Set(CURATED.map(([path]) => path))];
export function featuredEntries(): CatalogEntry[] {
  return FEATURED_PATHS.map((p) => byPath.get(p)).filter((e): e is CatalogEntry => !!e);
}
