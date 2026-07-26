"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ReactFlowProvider, MarkerType, type Node, type Edge } from "@xyflow/react";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { ClipboardCopy, Moon, Search, Sparkles, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { DiagramCanvas, type ManualEdgeOptions } from "@/components/diagram-canvas";
import { serializeDiagram } from "@/lib/serialize";
import { parseDiagram, type ParseResult } from "@/lib/parser";
import { layoutGraph, assignHandles } from "@/lib/layout";
import { layoutWithElk } from "@/lib/elk-layout";
import {
  searchCatalog,
  featuredEntries,
  themedIcon,
  CATALOG,
  PROVIDER_LABELS,
  PROVIDER_FILTERS,
  CATEGORY_FILTERS,
  type CatalogEntry,
} from "@/lib/catalog";

const CATALOG_TOTAL = CATALOG.length;

const EXAMPLES: Record<string, string> = {
  "AWS e-commerce platform": `title E-Commerce Web Platform
Users -> CloudFront : cached content
Admins (user) -> Route 53 : admin.shop.com
region us-east-1 {
  vpc Production VPC {
    subnet Public Subnet {
      ALB
      NAT Gateway
    }
    subnet Private Subnet {
      Web (ec2)
      Orders API (ecs)
      RDS
      ElastiCache
    }
  }
  Assets (s3)
  SQS
  Email Worker (lambda)
}
CloudFront -> ALB : dynamic requests
CloudFront -> Assets (s3) : static assets
Route 53 -> ALB : resolve & route
ALB -> Web (ec2) : web traffic
ALB -> Orders API (ecs) : /api/orders
Web (ec2) <-> ElastiCache : sessions
Orders API (ecs) -> RDS : transactions
Orders API (ecs) -> Stripe : charge card [violet]
Orders API (ecs) -> SQS : order events [green]
SQS -> Email Worker (lambda) : consume queue [green]
Email Worker (lambda) -> SES : send receipts [green]
Web (ec2) --> CloudWatch : logs & metrics [gray]
Orders API (ecs) --> CloudWatch : traces [gray]
NAT Gateway -> Internet Gateway : outbound egress`,

  "Secure SFTP with SSO": `title Enterprise SFTP with Okta SSO
Operator [icon: user]
Okta [icon: okta, label: "Okta (SSO & Groups)"]
GitHub Actions [icon: github-actions] {
  Runner [icon: python, label: "Runner (main.py + boto3)"]
}
AWS account [icon: aws, label: "DevOps Account"] {
  OIDC Role [icon: aws-iam, label: "OIDC Role (least privilege)"]
  WAF [icon: aws-waf, label: "WAF (Regional ACL)"]
  Transfer SFTP [icon: aws-transfer-family]
  Auth Lambda [icon: aws-lambda, label: "Auth (account lockout)"]
  Expiry Lambda [icon: aws-lambda, label: "Expire stale users"]
  Credentials DB [icon: aws-dynamodb, label: "DynamoDB (PBKDF2 hashes)"]
  Files [icon: aws-s3, label: "S3 (per-user dirs)"]
  Alarms [icon: aws-cloudwatch-alarm, label: "Brute-force alarms"]
}
Operator > Runner: 1. dispatch workflow [color: Red]
Runner > OIDC Role: 2. assume role via OIDC [color: Red]
OIDC Role > Credentials DB, Files: 3. scoped access [color: Red]
Operator > WAF: sftp.example.com [color: Green]
WAF > Transfer SFTP: inspected traffic [color: Green]
Transfer SFTP > Auth Lambda: verify credentials [color: Green]
Auth Lambda > Credentials DB: check hash + lockout [color: Green]
Auth Lambda > Okta: verify group membership [color: Green]
Transfer SFTP > Files: per-user directory [color: Green]
Expiry Lambda > Credentials DB: purge expired users [color: Orange]
Expiry Lambda > Okta: remove from group [color: Orange]
Auth Lambda --> Alarms : failed attempts [gray]
Runner --> CloudWatch : audit logs [gray]`,

  "AI / RAG platform": `title RAG Chat Platform
Users -> Chat UI (nextjs) : chat message
Chat UI (nextjs) -> API (fastapi) : REST call
API (fastapi) -> Auth (clerk) : verify session
API (fastapi) -> Router (langchain) : orchestrate [orange]
Router (langchain) -> Claude : primary model [orange]
Router (langchain) ..> Ollama : local fallback [orange]
Router (langchain) -> Guardrails (huggingface) : moderate output [orange]
API (fastapi) -> Embeddings (openai) : embed query [violet]
API (fastapi) -> Pinecone : similarity search [violet]
group Data Pipeline {
  Docs (s3) -> Airflow : nightly sync
  Airflow -> Chunker (python) : chunk & clean
  Chunker (python) -> Embeddings (openai) : batch embed
  Chunker (python) -> Pinecone : upsert vectors
}
API (fastapi) <-> Redis : session cache
API (fastapi) --> LangSmith (langchain) : traces [gray]
Evals (wandb) ..> Router (langchain) : quality checks [gray]`,

  "Mermaid CI/CD pipeline": `flowchart LR
  DEV[Developer] -->|git push| GH[GitHub]
  GH -->|webhook| CI[GitHub Actions]
  CI -->|run checks| LINT[ESLint] & TEST[Jest] & SCAN[Snyk]
  CI -->|build| IMG[Docker]
  IMG -->|push image| REG[Container Registry]
  TEST -.->|coverage| COV[Codecov]
  SCAN -.->|vulnerabilities| SEC[Security Report]
  REG -->|auto deploy| APP1
  APP1 -->|manual approve| APP2
  subgraph Staging
    APP1[Cloud Run]
  end
  subgraph Production
    APP2[Kubernetes]
    HELM[Helm]
  end
  HELM -->|release| APP2
  APP2 -.->|metrics| MON[Grafana]
  MON -->|alerts| SLACK[Slack]`,

  "Multi-cloud DR": `title Multi-Cloud Disaster Recovery
Users -> Cloudflare : anycast DNS
cloud AWS Primary {
  ALB -> App (ecs) : distribute load
  App (ecs) -> Aurora : transactions
  App (ecs) <-> Redis : sessions
}
cloud Azure Standby {
  App Gateway (application gateway) -> Standby App (azure vm) : route
  Standby App (azure vm) -> Azure SQL : queries
}
cloud GCP Analytics {
  BigQuery
  Looker (looker studio) [icon: gcp-looker]
}
Cloudflare -> ALB : active path [green]
Cloudflare ..> App Gateway (application gateway) : failover path [red]
Aurora <-> Azure SQL : cross-cloud replication [violet]
Aurora --> BigQuery : nightly export [blue]
BigQuery -> Looker (looker studio) : dashboards [blue]
App (ecs) -> Vault : fetch secrets
Site VPN (site to site vpn) <-> App Gateway (application gateway) : private link`,
};

const AI_PROMPT = `You are writing input for a diagram-as-code tool. Output ONLY the diagram text — no explanations, no code fences.

Syntax rules:
- One statement per line.
- Connections: A -> B (arrow), A -> B : label (labeled), A --> B (dashed), A ..> B (dotted), A <-> B (both ways), A -> B, C, D (fan-out).
- Nodes: plain names pick icons automatically (EC2, ALB, postgres, redis, github actions, auth0, stripe, openai...).
  Custom name + type: Checkout API (lambda). Explicit icon: Runner [icon: python].
- Groups are nestable: vpc Production { ... } — kinds: vpc, subnet, region, az, account, cloud, cluster, sg, group.
- Color one line's arrows by ending it with [red] or [#ff8800] (or [color: red] after a label).
- Optional first line: title My Architecture
- Comments start with # or //.

Icons exist for every AWS, Azure and Google Cloud service, plus databases, dev tools, git/CI, auth, socials, SaaS brands and protocol servers (sftp, smtp, vpn, ssh).

Describe this system as a diagram:
[DESCRIBE YOUR SYSTEM HERE — the services, how they connect, and what sits inside what]`;

const ARROW_COLORS: Array<{ label: string; value: string }> = [
  { label: "Black", value: "#1A1A1A" },
  { label: "Gray", value: "#64748B" },
  { label: "Blue", value: "#2563EB" },
  { label: "Green", value: "#16A34A" },
  { label: "Red", value: "#DC2626" },
  { label: "Orange", value: "#EA580C" },
  { label: "Violet", value: "#7C3AED" },
];

const ARROW_TYPES: Array<{ label: string; value: string }> = [
  { label: "Smooth", value: "smoothstep" },
  { label: "Straight", value: "straight" },
  { label: "Curved", value: "default" },
  { label: "Step", value: "step" },
];

const LINE_STYLES: Array<{ label: string; value: string }> = [
  { label: "Solid", value: "solid" },
  { label: "Dashed", value: "dashed" },
  { label: "Dotted", value: "dotted" },
];

const BOX_COLORS: Array<{ label: string; value: string }> = [
  { label: "Auto", value: "auto" },
  ...ARROW_COLORS,
];

/** In dark mode near-black reads as invisible — swap it for the light ink (and back). */
const themedInk = (color: string | undefined, isDark: boolean): string | undefined =>
  color === "#1A1A1A" && isDark ? "#E5E5E5" : color === "#E5E5E5" && !isDark ? "#1A1A1A" : color;

function buildFlow(
  result: ParseResult,
  showNumbers: boolean,
  defaultColor: string,
  arrowType: string,
  lineStyle: string,
  boxColor: string,
  isDark: boolean,
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [
    ...result.groups.map((g) => ({
      id: g.id,
      type: "group",
      position: { x: 0, y: 0 },
      data: { label: g.label, kind: g.kind, icon: g.icon, line: g.line },
      ...(g.parent ? { parentId: g.parent } : {}),
    })),
    ...result.nodes.map((n) => ({
      id: n.id,
      type: "aws",
      position: { x: 0, y: 0 },
      data: {
        label: n.label,
        icon: n.icon,
        serviceLabel: n.serviceLabel,
        unknown: n.unknown,
        color: themedInk(n.color, isDark),
        boxColor: boxColor === "auto" ? undefined : themedInk(boxColor, isDark),
        line: n.line,
      },
      ...(n.parent ? { parentId: n.parent } : {}),
    })),
  ];

  // offset parallel edges between the same pair so they don't overlap
  const pairCount = new Map<string, number>();
  const edges: Edge[] = result.edges.map((e) => {
    const pairKey = [e.source, e.target].sort().join("|");
    const k = pairCount.get(pairKey) ?? 0;
    pairCount.set(pairKey, k + 1);
    const label = showNumbers ? (e.label ? `${e.seq} · ${e.label}` : `${e.seq}`) : e.label;
    const color = themedInk(e.color, isDark) ?? defaultColor;
    const dash = e.dashed
      ? "7 5"
      : e.dotted
        ? "2 5"
        : lineStyle === "dashed"
          ? "7 5"
          : lineStyle === "dotted"
            ? "2 5"
            : undefined;
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      label,
      type: "editable",
      data: {
        variant: arrowType,
        offset: 24 + k * 16,
        line: e.line,
        // round-trip metadata: distinguishes per-edge DSL styling from the
        // global defaults so restyles and serialization stay faithful
        seq: e.seq,
        baseLabel: e.label,
        explicitColor: e.color ? true : undefined,
        explicitDash: e.dashed ? "dashed" : e.dotted ? "dotted" : undefined,
      },
      style: {
        stroke: color,
        strokeWidth: 1.3,
        strokeOpacity: 0.92,
        ...(dash ? { strokeDasharray: dash } : {}),
      },
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 15, height: 15 },
      ...(e.bidirectional
        ? { markerStart: { type: MarkerType.ArrowClosed, color, width: 15, height: 15 } }
        : {}),
    } as Edge;
  });

  return { nodes, edges };
}

export default function EditorPage() {
  const [text, setText] = useState("");
  const [direction, setDirection] = useState<"LR" | "TB">("LR");
  const [showNumbers, setShowNumbers] = useState(false);
  const [arrowColor, setArrowColor] = useState(ARROW_COLORS[0].value);
  const [arrowType, setArrowType] = useState(ARROW_TYPES[0].value);
  const [lineStyle, setLineStyle] = useState(LINE_STYLES[0].value);
  const [boxColor, setBoxColor] = useState(BOX_COLORS[0].value);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [query, setQuery] = useState("");
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("builder");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const optsRef = useRef({ direction, showNumbers, arrowColor, arrowType, lineStyle, boxColor, resolvedTheme });
  optsRef.current = { direction, showNumbers, arrowColor, arrowType, lineStyle, boxColor, resolvedTheme };

  // ---- undo/redo: bounded snapshot history of { nodes, edges, text } ----
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  const textRef = useRef(text);
  nodesRef.current = nodes;
  edgesRef.current = edges;
  textRef.current = text;
  const undoStack = useRef<Array<{ nodes: Node[]; edges: Edge[]; text: string }>>([]);
  const redoStack = useRef<Array<{ nodes: Node[]; edges: Edge[]; text: string }>>([]);
  const pushHistory = useCallback(() => {
    undoStack.current.push({ nodes: nodesRef.current, edges: edgesRef.current, text: textRef.current });
    if (undoStack.current.length > 60) undoStack.current.shift();
    redoStack.current = [];
  }, []);

  // A Mermaid header sets the direction, but an explicit dropdown pick wins
  // until the header itself changes.
  const userDirRef = useRef<"LR" | "TB" | null>(null);
  const lastHeaderDirRef = useRef<"LR" | "TB" | undefined>(undefined);

  const generate = useCallback(
    async (
      source: string,
      opts: {
        silent?: boolean;
        dir?: "LR" | "TB";
        numbers?: boolean;
        color?: string;
        type?: string;
        line?: string;
        box?: string;
        noHistory?: boolean;
      } = {},
    ) => {
      const numbers = opts.numbers ?? optsRef.current.showNumbers;
      let color = opts.color ?? optsRef.current.arrowColor;
      const type = opts.type ?? optsRef.current.arrowType;
      const line = opts.line ?? optsRef.current.lineStyle;
      const box = opts.box ?? optsRef.current.boxColor;
      // default black flips to light in dark mode so arrows stay visible
      if (color === ARROW_COLORS[0].value && optsRef.current.resolvedTheme === "dark") {
        color = "#E5E5E5";
      }
      const result = parseDiagram(source);
      if (result.nodes.length === 0) {
        if (!opts.silent) toast.error("Couldn't find any services. Try e.g. \"Users -> ALB -> EC2 -> RDS\".");
        return;
      }
      // a Mermaid header ("flowchart TB") wins unless the user explicitly
      // picked a direction since the header was last seen/changed
      if (result.direction && result.direction !== lastHeaderDirRef.current) {
        lastHeaderDirRef.current = result.direction;
        userDirRef.current = null;
      }
      if (!result.direction) lastHeaderDirRef.current = undefined;
      const headerDir = userDirRef.current ? undefined : result.direction;
      const dir = opts.dir ?? headerDir ?? optsRef.current.direction;
      if (headerDir && !opts.dir && headerDir !== optsRef.current.direction) {
        setDirection(headerDir);
      }
      const isDark = optsRef.current.resolvedTheme === "dark";
      const { nodes: rfNodes, edges: rfEdges } = buildFlow(
        result, numbers, color, type, line, box, isDark,
      );
      let laidOut: Node[];
      let finalEdges: Edge[];
      try {
        // ELK: hierarchy-aware layered layout with collision-avoiding edge routes
        const res = await layoutWithElk(rfNodes, rfEdges, dir);
        laidOut = res.nodes;
        finalEdges = res.edges;
      } catch (err) {
        console.warn("ELK layout failed — falling back to dagre", err);
        const laid = layoutGraph(rfNodes, rfEdges, dir);
        const spread = assignHandles(laid, rfEdges);
        laidOut = spread.nodes;
        finalEdges = spread.edges;
      }
      if (result.title) {
        const roots = laidOut.filter((n) => !n.parentId);
        let minX = 0;
        let minY = 0;
        for (const n of roots) {
          minX = Math.min(minX, n.position.x);
          minY = Math.min(minY, n.position.y);
        }
        laidOut = [
          {
            id: "__title__",
            type: "title",
            position: { x: minX, y: minY - 72 },
            data: { label: result.title },
            selectable: false,
          },
          ...laidOut,
        ];
      }
      if (!opts.noHistory && nodesRef.current.length > 0) pushHistory();
      setNodes(laidOut);
      setEdges(finalEdges);
      setFitTrigger((v) => v + 1);
      if (!opts.silent) {
        if (result.warnings.length > 2) {
          toast.warning(`${result.warnings.length} services weren't recognized — using generic icons.`, {
            description: result.warnings.slice(0, 3).map((w) => w.match(/"([^"]+)"/)?.[1] ?? w).join(", ") + "…",
          });
        } else {
          for (const warning of result.warnings) toast.warning(warning);
        }
        toast.success(
          `Diagram built: ${result.nodes.length} services, ${result.edges.length} connections` +
            (result.groups.length ? `, ${result.groups.length} groups.` : "."),
        );
      }
    },
    [pushHistory],
  );

  // re-color arrows/boxes in place when the theme flips — a full regenerate
  // would wipe manual positions and any canvas-only nodes/edges
  const lastTheme = useRef(resolvedTheme);
  useEffect(() => {
    if (!mounted || resolvedTheme === lastTheme.current) return;
    lastTheme.current = resolvedTheme;
    const isDark = resolvedTheme === "dark";
    const from = isDark ? "#1A1A1A" : "#E5E5E5";
    const to = isDark ? "#E5E5E5" : "#1A1A1A";
    const remapMarker = (m: Edge["markerEnd"]) =>
      typeof m === "object" && m?.color === from ? { ...m, color: to } : m;
    setEdges((cur) =>
      cur.map((e) =>
        e.style?.stroke === from
          ? {
              ...e,
              style: { ...e.style, stroke: to },
              markerEnd: remapMarker(e.markerEnd),
              markerStart: remapMarker(e.markerStart),
            }
          : e,
      ),
    );
    setNodes((cur) =>
      cur.map((n) => {
        const d = n.data as { color?: string; boxColor?: string };
        if (d?.color !== from && d?.boxColor !== from) return n;
        return {
          ...n,
          data: {
            ...n.data,
            color: d.color === from ? to : d.color,
            boxColor: d.boxColor === from ? to : d.boxColor,
          },
        };
      }),
    );
  }, [resolvedTheme, mounted]);

  const [iconLimit, setIconLimit] = useState(200);
  useEffect(() => setIconLimit(200), [query, providerFilter, categoryFilter]);

  const { entries: searchResults, total: searchTotal } = useMemo(() => {
    if (query.trim() || providerFilter !== "all" || categoryFilter !== "all") {
      return searchCatalog(query, iconLimit, providerFilter, categoryFilter);
    }
    const featured = featuredEntries();
    return { entries: featured, total: featured.length };
  }, [query, providerFilter, categoryFilter, iconLimit]);

  const groupedResults = useMemo(() => {
    const groups = new Map<string, CatalogEntry[]>();
    for (const entry of searchResults) {
      const list = groups.get(entry.provider) ?? [];
      list.push(entry);
      groups.set(entry.provider, list);
    }
    return [...groups.entries()];
  }, [searchResults]);

  const appendToBuilder = (entry: CatalogEntry) =>
    setText((t) => (t.trim() ? `${t}\n${entry.label}` : entry.label));

  const effectiveArrowColor =
    arrowColor === ARROW_COLORS[0].value && mounted && resolvedTheme === "dark"
      ? "#E5E5E5"
      : arrowColor;

  const manualEdgeOptions = useMemo<ManualEdgeOptions>(
    () => ({
      color: effectiveArrowColor,
      variant: arrowType,
      dash: lineStyle === "dashed" ? "7 5" : lineStyle === "dotted" ? "2 5" : undefined,
    }),
    [effectiveArrowColor, arrowType, lineStyle],
  );

  // serialize + write back, keeping node/edge data.line pointed at the new text
  const writeSerialized = useCallback(
    (clearWhenEmpty: boolean) => {
      const nonTitle = nodesRef.current.filter((n) => n.type !== "title");
      if (nonTitle.length === 0) {
        if (clearWhenEmpty) setText("");
        return false;
      }
      const { text: out, lines } = serializeDiagram(nodesRef.current, edgesRef.current, {
        defaultColor: syncRef.current.effectiveArrowColor,
        lineStyle: optsRef.current.lineStyle,
        showNumbers: optsRef.current.showNumbers,
      });
      setText(out);
      setNodes((cur) =>
        cur.map((n) => (lines.has(n.id) ? { ...n, data: { ...n.data, line: lines.get(n.id) } } : n)),
      );
      setEdges((cur) =>
        cur.map((e) => (lines.has(e.id) ? { ...e, data: { ...e.data, line: lines.get(e.id) } } : e)),
      );
      return true;
    },
    [],
  );

  const captureCanvas = () => {
    if (!writeSerialized(false)) {
      toast.error("Canvas is empty — drag icons from the Icons tab to start building.");
      return;
    }
    toast.success("Canvas captured into the builder text.");
  };

  const copyAiPrompt = () => {
    navigator.clipboard
      .writeText(AI_PROMPT)
      .then(() => toast.success("Prompt copied — paste it into ChatGPT, Claude or Gemini."))
      .catch(() => toast.error("Couldn't access the clipboard."));
  };

  // layout lock: pan/zoom freely without accidentally moving diagram items
  const [locked, setLocked] = useState(false);

  // manual canvas edits (add/connect/rename/delete/icon swap) sync back into the text
  const [syncCanvas, setSyncCanvas] = useState(true);
  const manualDirty = useRef(false);
  const syncRef = useRef({ syncCanvas, effectiveArrowColor });
  syncRef.current = { syncCanvas, effectiveArrowColor };
  const handleManualChange = useCallback(() => {
    manualDirty.current = true;
  }, []);
  useEffect(() => {
    if (!manualDirty.current || !syncRef.current.syncCanvas) return;
    manualDirty.current = false;
    // deleting the last node clears the text too — otherwise the old DSL
    // would silently resurrect the diagram on the next Generate
    writeSerialized(true);
  }, [nodes, edges, writeSerialized]);

  // ---- draft persistence: survive reloads without a backend ----
  const restoredRef = useRef(false);
  useEffect(() => {
    if (!mounted || restoredRef.current) return;
    restoredRef.current = true;
    try {
      const raw = localStorage.getItem("lumagram:draft:v1");
      if (!raw) return;
      const d = JSON.parse(raw) as Record<string, unknown>;
      if (typeof d.direction === "string" && (d.direction === "LR" || d.direction === "TB")) setDirection(d.direction);
      if (typeof d.showNumbers === "boolean") setShowNumbers(d.showNumbers);
      if (typeof d.arrowColor === "string") setArrowColor(d.arrowColor);
      if (typeof d.arrowType === "string") setArrowType(d.arrowType);
      if (typeof d.lineStyle === "string") setLineStyle(d.lineStyle);
      if (typeof d.boxColor === "string") setBoxColor(d.boxColor);
      if (typeof d.syncCanvas === "boolean") setSyncCanvas(d.syncCanvas);
      if (typeof d.locked === "boolean") setLocked(d.locked);
      if (typeof d.text === "string" && d.text.trim()) {
        setText(d.text);
        generate(d.text, {
          silent: true,
          noHistory: true,
          dir: d.direction === "TB" ? "TB" : "LR",
          numbers: typeof d.showNumbers === "boolean" ? d.showNumbers : undefined,
          color: typeof d.arrowColor === "string" ? d.arrowColor : undefined,
          type: typeof d.arrowType === "string" ? d.arrowType : undefined,
          line: typeof d.lineStyle === "string" ? d.lineStyle : undefined,
          box: typeof d.boxColor === "string" ? d.boxColor : undefined,
        });
      }
    } catch {
      /* corrupt draft — start fresh */
    }
  }, [mounted, generate]);

  useEffect(() => {
    if (!restoredRef.current) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(
          "lumagram:draft:v1",
          JSON.stringify({ text, direction, showNumbers, arrowColor, arrowType, lineStyle, boxColor, syncCanvas, locked }),
        );
      } catch {
        /* storage full/unavailable */
      }
    }, 400);
    return () => clearTimeout(id);
  }, [text, direction, showNumbers, arrowColor, arrowType, lineStyle, boxColor, syncCanvas, locked]);

  // ---- undo / redo (⌘Z / ⇧⌘Z) for canvas + text state ----
  const restoreSnapshot = useCallback(
    (from: React.RefObject<Array<{ nodes: Node[]; edges: Edge[]; text: string }>>, to: React.RefObject<Array<{ nodes: Node[]; edges: Edge[]; text: string }>>) => {
      const snap = from.current?.pop();
      if (!snap) return;
      to.current?.push({ nodes: nodesRef.current, edges: edgesRef.current, text: textRef.current });
      manualDirty.current = false;
      setNodes(snap.nodes);
      setEdges(snap.edges);
      setText(snap.text);
    },
    [],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
      const el = e.target as HTMLElement;
      // let inputs/textareas keep their native undo
      if (el.closest("input, textarea, [contenteditable]")) return;
      e.preventDefault();
      if (e.shiftKey) restoreSnapshot(redoStack, undoStack);
      else restoreSnapshot(undoStack, redoStack);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [restoreSnapshot]);

  // clicking a node/arrow on the canvas scrolls to + selects its source line
  const highlightLine = useCallback(
    (line: number) => {
      // on touch devices this would switch tabs and pop the keyboard over the canvas
      if (window.matchMedia("(pointer: coarse)").matches) return;
      setActiveTab("builder");
      requestAnimationFrame(() => {
        const ta = textareaRef.current;
        if (!ta) return;
        const lines = ta.value.split("\n");
        if (line >= lines.length) return;
        let start = 0;
        for (let i = 0; i < line; i++) start += lines[i].length + 1;
        const end = start + lines[line].length;
        // select + scroll WITHOUT stealing focus — focusing here would send the
        // next Backspace into the textarea instead of deleting the clicked node
        ta.setSelectionRange(start, end);
        const lineHeight = parseFloat(getComputedStyle(ta).lineHeight) || 18;
        ta.scrollTop = Math.max(0, line * lineHeight - ta.clientHeight / 2 + lineHeight);
      });
    },
    [],
  );

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
        <Link
          href="/"
          className="text-lg font-extrabold tracking-[-0.04em] text-foreground"
        >
          Luminary<span className="text-primary">.</span>
        </Link>
        <span className="h-4 w-px bg-border" />
        <h1 className="text-sm font-semibold">Lumagram</h1>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto"
          aria-label="Toggle dark mode"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          {mounted && resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
        <aside className="flex h-[45%] min-h-0 w-full shrink-0 flex-col overflow-hidden border-t border-border lg:h-auto lg:w-[400px] lg:border-t-0 lg:border-r">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as string)}
            className="flex min-h-0 flex-1 flex-col gap-0"
          >
            <div className="border-b border-border p-3">
              <TabsList className="w-full">
                <TabsTrigger value="builder" className="flex-1">Builder</TabsTrigger>
                <TabsTrigger value="services" className="flex-1">Icons</TabsTrigger>
                <TabsTrigger value="guide" className="flex-1">Guide</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="builder" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
              <div className="flex items-center gap-2">
                <Select
                  onValueChange={(v) => {
                    const example = EXAMPLES[v as string];
                    if (!example) return;
                    setText(example);
                    generate(example);
                  }}
                >
                  <SelectTrigger className="flex-1" size="sm">
                    <SelectValue placeholder="Load an example…" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(EXAMPLES).map((name) => (
                      <SelectItem key={name} value={name}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={direction}
                  onValueChange={(v) => {
                    userDirRef.current = v as "LR" | "TB";
                    setDirection(v as "LR" | "TB");
                    generate(text, { silent: true, dir: v as "LR" | "TB" });
                  }}
                >
                  <SelectTrigger size="sm" className="w-40" aria-label="Layout direction">
                    <SelectValue>{direction === "LR" ? "Left to Right" : "Top to Bottom"}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LR">Left to Right</SelectItem>
                    <SelectItem value="TB">Top to Bottom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Textarea
                ref={textareaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                spellCheck={false}
                placeholder={"Users -> CloudFront -> ALB -> EC2 -> RDS"}
                className="min-h-24 flex-1 resize-none font-mono text-xs leading-relaxed lg:min-h-44"
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") generate(text);
                }}
              />

              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2">
                  <Label htmlFor="numbers" className="text-xs text-muted-foreground">
                    Step numbers
                  </Label>
                  <Switch
                    id="numbers"
                    checked={showNumbers}
                    onCheckedChange={(checked: boolean) => {
                      setShowNumbers(checked);
                      // relabel in place — regenerating would wipe manual canvas edits
                      setEdges((cur) =>
                        cur.map((e) => {
                          const d = e.data as { seq?: number; baseLabel?: string } | undefined;
                          if (typeof d?.seq !== "number") return e;
                          const label = checked
                            ? d.baseLabel
                              ? `${d.seq} · ${d.baseLabel}`
                              : `${d.seq}`
                            : d.baseLabel;
                          return { ...e, label };
                        }),
                      );
                    }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2">
                  <Label htmlFor="sync" className="text-xs text-muted-foreground">
                    Sync edits to text
                  </Label>
                  <Switch
                    id="sync"
                    checked={syncCanvas}
                    onCheckedChange={(checked: boolean) => setSyncCanvas(checked)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2">
                  <Label className="text-xs text-muted-foreground">Arrows</Label>
                  <Select
                    value={arrowColor}
                    onValueChange={(v) => {
                      const isDark = mounted && resolvedTheme === "dark";
                      const oldColor = themedInk(arrowColor, isDark) ?? arrowColor;
                      const newColor = themedInk(v as string, isDark) ?? (v as string);
                      setArrowColor(v as string);
                      // recolor default-colored arrows in place; explicitly
                      // colored DSL edges keep their color
                      const remap = (m: Edge["markerEnd"]) =>
                        typeof m === "object" && m?.color === oldColor ? { ...m, color: newColor } : m;
                      setEdges((cur) =>
                        cur.map((e) => {
                          if ((e.data as { explicitColor?: boolean })?.explicitColor) return e;
                          if (e.style?.stroke !== oldColor) return e;
                          return {
                            ...e,
                            style: { ...e.style, stroke: newColor },
                            markerEnd: remap(e.markerEnd),
                            markerStart: remap(e.markerStart),
                          };
                        }),
                      );
                    }}
                  >
                    <SelectTrigger size="sm" className="w-24" aria-label="Default arrow color">
                      <SelectValue>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: arrowColor }} />
                          {ARROW_COLORS.find((c) => c.value === arrowColor)?.label}
                        </span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ARROW_COLORS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          <span className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.value }} />
                            {c.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2">
                  <Label className="text-xs text-muted-foreground">Style</Label>
                  <Select
                    value={arrowType}
                    onValueChange={(v) => {
                      setArrowType(v as string);
                      // swap the routing variant in place — ELK-routed edges keep
                      // their path, live-routed ones re-render with the new shape
                      setEdges((cur) =>
                        cur.map((e) => ({ ...e, data: { ...e.data, variant: v as string } })),
                      );
                    }}
                  >
                    <SelectTrigger size="sm" className="w-24" aria-label="Arrow routing style">
                      <SelectValue>{ARROW_TYPES.find((t) => t.value === arrowType)?.label}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ARROW_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2">
                  <Label className="text-xs text-muted-foreground">Line</Label>
                  <Select
                    value={lineStyle}
                    onValueChange={(v) => {
                      setLineStyle(v as string);
                      const dash = v === "dashed" ? "7 5" : v === "dotted" ? "2 5" : undefined;
                      // restyle in place; DSL-dashed/dotted edges keep their own dash
                      setEdges((cur) =>
                        cur.map((e) => {
                          if ((e.data as { explicitDash?: string })?.explicitDash) return e;
                          const style = { ...e.style };
                          if (dash) style.strokeDasharray = dash;
                          else delete style.strokeDasharray;
                          return { ...e, style };
                        }),
                      );
                    }}
                  >
                    <SelectTrigger size="sm" className="w-24" aria-label="Line style">
                      <SelectValue>{LINE_STYLES.find((l) => l.value === lineStyle)?.label}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {LINE_STYLES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2">
                  <Label className="text-xs text-muted-foreground">Boxes</Label>
                  <Select
                    value={boxColor}
                    onValueChange={(v) => {
                      const value = v as string;
                      setBoxColor(value);
                      const ink = themedInk(value, mounted && resolvedTheme === "dark");
                      // apply live so existing boxes keep their boxed state
                      setNodes((cur) =>
                        cur.map((n) =>
                          n.type === "aws"
                            ? { ...n, data: { ...n.data, boxColor: value === "auto" ? undefined : ink } }
                            : n,
                        ),
                      );
                    }}
                  >
                    <SelectTrigger size="sm" className="w-24" aria-label="Box border color">
                      <SelectValue>{BOX_COLORS.find((c) => c.value === boxColor)?.label}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {BOX_COLORS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          <span className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full border border-border"
                              style={c.value === "auto" ? undefined : { backgroundColor: c.value }}
                            />
                            {c.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={() => generate(text)} className="w-full">
                <Sparkles className="h-4 w-4" />
                Generate diagram
              </Button>
              <Button variant="outline" onClick={captureCanvas} className="w-full">
                <ClipboardCopy className="h-4 w-4" />
                Capture canvas as text
              </Button>


            </TabsContent>

            <TabsContent value="services" className="flex min-h-0 flex-1 flex-col">
              <div className="space-y-2 border-b border-border p-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Search ${CATALOG_TOTAL.toLocaleString()} icons (EC2, k8s, GitHub…)`}
                    className="pl-8"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="pr-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Provider
                  </span>
                  {PROVIDER_FILTERS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={providerFilter === p}
                      onClick={() => setProviderFilter(p)}
                      className={
                        providerFilter === p
                          ? "rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground"
                          : "rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-accent"
                      }
                    >
                      {p === "all" ? "All" : PROVIDER_LABELS[p]}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="pr-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Type
                  </span>
                  <button
                    type="button"
                    aria-pressed={categoryFilter === "all"}
                    onClick={() => setCategoryFilter("all")}
                    className={
                      categoryFilter === "all"
                        ? "rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground"
                        : "rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-accent"
                    }
                  >
                    All
                  </button>
                  {CATEGORY_FILTERS.map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      aria-pressed={categoryFilter === c.key}
                      onClick={() => setCategoryFilter((cur) => (cur === c.key ? "all" : c.key))}
                      className={
                        categoryFilter === c.key
                          ? "rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground"
                          : "rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-accent"
                      }
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <ScrollArea className="min-h-0 flex-1">
                <div className="space-y-4 p-4">
                  <p className="text-[11px] text-muted-foreground">
                    {query.trim() || providerFilter !== "all" || categoryFilter !== "all"
                      ? `Showing ${searchResults.length.toLocaleString()} of ${searchTotal.toLocaleString()} icons`
                      : `Popular icons — search or pick a filter to browse all ${CATALOG_TOTAL.toLocaleString()}`}
                  </p>
                  {groupedResults.length === 0 && (
                    <p className="text-xs text-muted-foreground">No icons match “{query}”.</p>
                  )}
                  {groupedResults.map(([provider, entries]) => (
                    <div key={provider}>
                      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        {PROVIDER_LABELS[provider] ?? provider}
                        <span className="ml-1.5 font-normal normal-case opacity-60">{entries.length}</span>
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {entries.map((entry) => (
                          <button
                            key={entry.icon}
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData(
                                "application/diagram-icon",
                                JSON.stringify({
                                  icon: entry.icon,
                                  label: entry.label,
                                  serviceLabel: entry.label,
                                }),
                              );
                              e.dataTransfer.effectAllowed = "copy";
                            }}
                            onClick={() => appendToBuilder(entry)}
                            title={`Click to add "${entry.label}" to the text — or drag it onto the canvas`}
                            className="flex cursor-grab items-center gap-2 rounded-md border border-border bg-card px-2 py-1.5 text-left hover:bg-accent active:cursor-grabbing"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={themedIcon(entry.icon, mounted && resolvedTheme === "dark")}
                              alt=""
                              loading="lazy"
                              className="h-6 w-6 shrink-0"
                            />
                            <span className="truncate text-xs">{entry.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {searchResults.length < searchTotal && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setIconLimit((l) => l + 400)}
                    >
                      Show more ({(searchTotal - searchResults.length).toLocaleString()} remaining)
                    </Button>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="guide" className="min-h-0 flex-1">
              <ScrollArea className="h-full">
                <div className="space-y-5 p-4 text-xs leading-relaxed text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[11px] [&_code]:text-foreground [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-foreground [&_h4]:font-medium [&_h4]:text-foreground [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-2.5 [&_pre]:font-mono [&_pre]:text-[11px] [&_pre]:leading-relaxed [&_pre]:text-foreground">
                  <div className="space-y-1.5">
                    <h3>How to use this tool</h3>
                    <p>
                      This app turns a description of a system into an architecture diagram you
                      can download as a PNG. There are <strong>three ways to build</strong>: type
                      simple text, draw visually with your mouse, or let an AI write the text for
                      you. Mix them freely — they all stay in sync.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>Cheat sheet</h4>
                    <pre>{`A -> B : label        connect (--> dashed · ..> dotted · <-> both ways)
Name (service)        pick an icon by type · Name [icon: x] explicit
A -> B [red]          color one line's arrows
vpc Prod { ... }      nested groups
title My Diagram      heading · #, //, %% comments`}</pre>
                    <p>
                      On the canvas: click = spotlight + jump to code · double-click or
                      right-click a label = rename (<code>F2</code>), an icon = change icon
                      (<code>i</code>) · drag from a node dot = draw arrow · Backspace = delete ·
                      Shift-select = align tools · <code>⌘/Ctrl + Z</code> = undo ·{" "}
                      <code>L</code> (or the Lock button / right-click the canvas) = lock the
                      layout so panning can&apos;t move anything. Your draft autosaves in this
                      browser.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>1 · Quick start (30 seconds)</h4>
                    <p>
                      In the Builder tab, type one connection per line and press{" "}
                      <strong>Generate diagram</strong> (or <code>⌘/Ctrl + Enter</code>):
                    </p>
                    <pre>{`Users -> Website (nextjs) -> API (lambda) -> Database (rds)`}</pre>
                    <p>
                      That&apos;s a complete diagram — names like <code>lambda</code>,{" "}
                      <code>rds</code>, <code>postgres</code>, <code>github</code> pick the right
                      icons automatically. Hit <strong>Download PNG</strong> when it looks good.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>2 · Build or edit visually — no code needed</h4>
                    <p>
                      Everything can also be done with the mouse, on an empty canvas or on a
                      generated diagram:
                    </p>
                    <p>· <strong>Add a service:</strong> drag any icon from the Icons tab onto the canvas.</p>
                    <p>· <strong>Connect:</strong> hover a node, then drag from its little dot to another node.</p>
                    <p>· <strong>Rename:</strong> double-click (or right-click) a node&apos;s label — or an arrow to edit its label.</p>
                    <p>· <strong>Change an icon:</strong> double-click (or right-click) the icon itself and pick a new one.</p>
                    <p>· <strong>Delete:</strong> select and press <code>Backspace</code>.</p>
                    <p>· <strong>Insert something between two services</strong> (e.g. a load balancer): drop it in, delete the old arrow, draw two new ones.</p>
                    <p>
                      With <strong>Sync edits to text</strong> on (the default), every one of
                      these edits rewrites the Builder text automatically, so the code always
                      matches the picture. Turn it off to protect hand-written text, and use{" "}
                      <strong>Capture canvas as text</strong> to sync manually.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>3 · Let AI write the diagram for you</h4>
                    <p>
                      Paste this prompt into ChatGPT, Claude, Gemini or any assistant, replace the
                      last line with your system, then paste the answer into the Builder and hit
                      Generate:
                    </p>
                    <pre className="whitespace-pre-wrap">{AI_PROMPT}</pre>
                    <Button variant="outline" size="sm" className="w-full" onClick={copyAiPrompt}>
                      <ClipboardCopy className="h-3.5 w-3.5" />
                      Copy AI prompt
                    </Button>
                    <p>
                      Two more AI routes that work out of the box: ask for a{" "}
                      <strong>Mermaid flowchart</strong> (most AIs know Mermaid well) and paste it
                      straight in, or paste an <strong>eraser.io</strong> diagram export — both
                      dialects are understood automatically.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>4 · Connections</h4>
                    <pre>{`Users -> CloudFront -> ALB -> EC2   chain (one arrow per hop)
API > Database                      Eraser style works too
A --> B                             dashed
A ..> B                             dotted
A <-> B                             both directions (<--> dashed)
A <- B                              reversed
A -> B, C, D                        one-to-many`}</pre>
                    <p>
                      Add a label with <code>A -&gt; B : label</code>. Toggle{" "}
                      <strong>Step numbers</strong> to number every arrow in written order. On the
                      canvas you can drag a label to reroute its arrow (double-click it to reset).
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>5 · Names &amp; icons</h4>
                    <pre>{`EC2                          plain name → auto icon
Checkout API (lambda)        your name + a service type
Runner [icon: python]        explicit icon
Risky DB [icon: rds, color: red]   tinted label/box`}</pre>
                    <p>
                      6,700+ icons: every AWS, Azure and Google Cloud service, databases, dev
                      tools, git/CI, auth providers, socials and SaaS brands, protocol servers
                      (<code>sftp</code>, <code>smtp</code>, <code>vpn</code>, <code>ssh</code>…)
                      and generic shapes. Search them in the <strong>Icons</strong> tab — click to
                      insert the name, or drag onto the canvas.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>6 · Groups &amp; nesting</h4>
                    <pre>{`title My Platform
region us-east-1 {
  vpc Production {
    subnet Private {
      Web (ec2)
    }
  }
}
GitHub Actions [icon: github-actions] {
  Runner [icon: python]
}`}</pre>
                    <p>
                      Kinds: <code>vpc</code> · <code>subnet</code> · <code>region</code> ·{" "}
                      <code>az</code> · <code>account</code> · <code>cloud</code> ·{" "}
                      <code>cluster</code> · <code>sg</code> · <code>group</code> — any other name
                      makes a generic container. Nest as deep as you like; arrows can cross
                      boundaries or point at a group itself. <code>title …</code> puts a heading
                      on the diagram (and in the PNG).
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>7 · Mermaid flowcharts</h4>
                    <pre>{`flowchart LR
  U[Users] --> CF[CloudFront]
  CF -->|forwards| WEB[Web Tier]
  WEB -.-> CW[CloudWatch]
  subgraph VPC
    WEB
  end`}</pre>
                    <p>
                      Auto-detected from the <code>flowchart</code>/<code>graph</code> header
                      (which also sets the direction). Node shapes, edge labels,{" "}
                      <code>&amp;</code> fan-outs and <code>subgraph … end</code> are supported.
                      Note: in Mermaid <code>--&gt;</code> means a <em>solid</em> arrow.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>8 · Colors &amp; styles</h4>
                    <pre>{`A -> B [red]                 one line's arrows
A -> B : label [color: blue] Eraser-style
A -> B [#ff8800]             any hex`}</pre>
                    <p>
                      Named colors: red, orange, amber, yellow, green, teal, cyan, blue, indigo,
                      violet, purple, pink, gray, black. Global controls above the Generate
                      button: <strong>Arrows</strong> (default color), <strong>Style</strong>{" "}
                      (smooth / straight / curved / step), <strong>Line</strong> (solid / dashed /
                      dotted), <strong>Boxes</strong> (border color of boxed nodes). Click any
                      icon once to put a box around it — arrows anchor to the icon normally, or to
                      the box when boxed.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>9 · Untangling big diagrams</h4>
                    <p>
                      Layout is automatic (ELK — the engine class used by professional tools):
                      nested containers, arrows routed around nodes, labels placed on their own
                      lanes. For diagrams with many arrows: select a node to{" "}
                      <strong>spotlight only its connections</strong>, click an arrow to isolate
                      it, or use the <strong>Flows</strong> legend (top-left, appears when arrows
                      have multiple colors) to show one colored flow at a time. Exporting while
                      focused captures exactly that view — handy for per-flow documentation.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>10 · Canvas &amp; export</h4>
                    <p>
                      Clicking any node or arrow highlights its line in the Builder text. Drag
                      nodes to fine-tune (snap-to-grid); Shift-click or Shift-drag selects several
                      for the align/distribute toolbar. Connection dots appear only on hover and
                      never in exports. Toggle dark mode in the header — icons and arrows adapt
                      automatically. <strong>Download PNG</strong> exports exactly what you see.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4>11 · Comments</h4>
                    <pre>{`# native comment
// Eraser-style comment
%% Mermaid comment`}</pre>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>

        <main className="min-w-0 flex-1">
          <ReactFlowProvider>
            <DiagramCanvas
              nodes={nodes}
              edges={edges}
              fitTrigger={fitTrigger}
              edgeOptions={manualEdgeOptions}
              onNodesChange={(updater) => setNodes(updater)}
              onEdgesChange={(updater) => setEdges(updater)}
              onSelectLine={highlightLine}
              onManualChange={handleManualChange}
              onBeforeChange={pushHistory}
              locked={locked}
              onLockedChange={setLocked}
            />
          </ReactFlowProvider>
        </main>
      </div>

      <footer className="flex h-9 shrink-0 items-center justify-between gap-3 border-t border-border px-4 text-[11px] text-muted-foreground">
        <p className="truncate">
          <span className="font-extrabold tracking-[-0.04em] text-foreground">
            Luminary<span className="text-primary">.</span>
          </span>{" "}
          — Lumagram is a product of{" "}
          <a
            href="https://luminary-dev.xyz"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            Luminary
          </a>
          <span className="hidden sm:inline">, a full-service digital studio</span>.
        </p>
        <a
          href="https://luminary-dev.xyz"
          target="_blank"
          rel="noreferrer"
          className="shrink-0 font-medium text-foreground underline-offset-2 hover:underline"
        >
          luminary-dev.xyz
        </a>
      </footer>
    </div>
  );
}
