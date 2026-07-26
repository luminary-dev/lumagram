/* Shared copy/data for the cover page — ported verbatim from the
   "Lumagram Landing v2" design export. */

/** DSL script typed out character-by-character in the hero demo. */
export const SCRIPT =
  "title Checkout path\nUsers -> CDN (cloudfront)\nvpc prod {\n  ALB -> EC2 -> RDS\n}\nCDN -> ALB : https";

/* Demo icons — existing app assets (identical to the design's ./graphics SVGs,
   which only differed in tag serialization). Paths verified on disk. */
export const DEMO_ICONS = {
  users: "/graphics/general/shapes/users01.svg",
  cdn: "/graphics/aws/Networking-Content-Delivery/CloudFront.svg",
  alb: "/graphics/aws/Networking-Content-Delivery/Elastic-Load-Balancing.svg",
  ec2: "/graphics/aws/Compute/EC2.svg",
  rds: "/graphics/aws/Database/RDS.svg",
} as const;

export type DialectKey = "native" | "eraser" | "mermaid";

export const DIALECT_TABS: { key: DialectKey; label: string }[] = [
  { key: "native", label: "Native" },
  { key: "eraser", label: "Eraser.io" },
  { key: "mermaid", label: "Mermaid" },
];

export interface Dialect {
  name: string;
  note: string;
  code: string;
  cheats: { t: string; d: string }[];
}

export const DIALECTS: Record<DialectKey, Dialect> = {
  native: {
    name: "native arrow syntax",
    note: "The default. Chains, fan-outs and nestable groups. Every canvas edit rewrites these same lines, so the text stays the source of truth.",
    code: "title Checkout path\nUsers -> CDN (cloudfront)\nvpc prod {\n  subnet private {\n    ALB -> EC2 -> RDS\n  }\n}\nCDN -> ALB : https\nEC2 --> CloudWatch : logs [gray]",
    cheats: [
      {
        t: "A -> B : label",
        d: "Arrow with an optional label; steps number themselves in written order",
      },
      { t: "A --> B", d: "Dashed" },
      {
        t: "Name (service)",
        d: "Icon by service nickname — fuzzy-resolved against 6,700 marks",
      },
      {
        t: "vpc Prod { … }",
        d: "Nestable container: vpc, subnet, region, az, account, cloud, cluster, sg",
      },
      { t: "A -> B [red]", d: "Per-line arrow color, or any hex" },
    ],
  },
  eraser: {
    name: "eraser.io dialect",
    note: "Paste an Eraser diagram-as-code file unchanged. Bracket properties, fan-out commas and titles all parse.",
    code: "title Checkout path\n\nUsers [icon: users]\nCDN [icon: aws-cloudfront, color: green]\nALB [icon: aws-elb]\nEC2 [icon: aws-ec2]\nRDS [icon: aws-rds]\n\nUsers > CDN: request\nCDN > ALB, EC2",
    cheats: [
      { t: "Node [icon: x]", d: "Explicit icon by id" },
      { t: "[color: red]", d: "Tints the node box" },
      { t: "A > B: label", d: "Eraser arrow form" },
      { t: "A > B, C, D", d: "Fan-out to several targets on one line" },
    ],
  },
  mermaid: {
    name: "mermaid flowchart",
    note: "Flowcharts from your repo render as-is — node shapes, subgraphs and dotted links included. Useful when the diagram already lives in a README.",
    code: "flowchart LR\n  U([Users]) --> CDN[CloudFront]\n  subgraph prod\n    ALB[ALB] --> EC2[EC2]\n    EC2 --> RDS[(RDS)]\n  end\n  CDN --> ALB\n  EC2 -.-> CW[CloudWatch]",
    cheats: [
      { t: "flowchart LR", d: "Direction header — LR, RL, TB, BT" },
      { t: "A[Label]", d: "Box; ([ ]) stadium, [( )] database, { } diamond" },
      { t: "A --> B", d: "Solid link; -.-> dotted, ==> thick" },
      { t: "subgraph … end", d: "Becomes a real Lumagram group container" },
    ],
  },
};

/** Variant A stats strip. */
export const STATS = [
  {
    v: "6,741",
    k: "official provider marks, dark variants generated for every one",
  },
  { v: "3", k: "input dialects, auto-detected and mixable in one file" },
  { v: "0", k: "accounts, watermarks, or export limits" },
  {
    v: "ELK",
    k: "layered layout with orthogonal edge routing and compound groups",
  },
] as const;

/** Variant B spec table. */
export const SPECS = [
  { k: "input", v: "3 dialects" },
  { k: "icons", v: "6,741" },
  { k: "layout", v: "ELK layered" },
  { k: "export", v: "PNG" },
  { k: "price", v: "free / MIT" },
] as const;
