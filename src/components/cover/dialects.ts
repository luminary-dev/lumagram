/* Shared copy/data for the cover page — ported verbatim from the
   "Lumagram Landing v2" design export. */

/** DSL script typed out character-by-character in the hero demo. */
export const SCRIPT =
  "title Checkout path\nUsers -> CDN (cloudfront)\nvpc prod {\n  ALB -> EC2 -> RDS : sql\n  EC2 -> Redis (elasticache)\n}\nCDN -> ALB : https";

/* Demo icons — these are the exact paths the studio's own resolver returns for
   each nickname (verified against resolveService() in src/lib/catalog.ts), so
   the hero mockup shows the same marks a user gets after typing the script.
   Note `users` resolves to the AWS legacy resource icon, not general/shapes. */
export const DEMO_ICONS = {
  users: "/graphics/aws/legacy/resource/Users.svg",
  cdn: "/graphics/aws/Networking-Content-Delivery/CloudFront.svg",
  alb: "/graphics/aws/Networking-Content-Delivery/Elastic-Load-Balancing.svg",
  ec2: "/graphics/aws/Compute/EC2.svg",
  rds: "/graphics/aws/Database/RDS.svg",
  redis: "/graphics/aws/Database/ElastiCache.svg",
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
    note: "The default. Chains, fan-outs and deeply nestable groups. Every canvas edit rewrites these same lines, so the text stays the source of truth.",
    code: "title Production checkout\nUsers -> CDN (cloudfront) : cache miss\ncloud aws {\n  vpc prod {\n    subnet public  { ALB (elb) }\n    subnet private {\n      ALB -> EC2 (ec2) -> RDS (rds) : sql\n      EC2 -> Redis (elasticache) : cache\n    }\n  }\n  EC2 --> CloudWatch (cloudwatch) : logs [gray]\n  RDS --> S3 (s3) : nightly backup [green]\n}\nCDN -> ALB : https",
    cheats: [
      {
        t: "A -> B : label",
        d: "Arrow with an optional label; steps number themselves in written order",
      },
      { t: "A -> B -> C", d: "Chain several hops on one line" },
      { t: "A --> B", d: "Dashed — good for async / logging edges" },
      {
        t: "Name (service)",
        d: "Icon by service nickname — fuzzy-resolved against 8,000 marks",
      },
      {
        t: "cloud aws { vpc { … } }",
        d: "Nest containers freely: cloud, account, region, az, vpc, subnet, cluster, sg",
      },
      { t: "A -> B [green]", d: "Per-line arrow color, or any hex" },
    ],
  },
  eraser: {
    name: "eraser.io dialect",
    note: "Paste an Eraser diagram-as-code file unchanged. Bracket properties, fan-out commas, groups and titles all parse.",
    code: "title Production checkout\n\nUsers [icon: users]\nCDN [icon: aws-cloudfront, color: green]\n\nprod [icon: aws-vpc] {\n  ALB [icon: aws-elb]\n  EC2 [icon: aws-ec2]\n  RDS [icon: aws-rds]\n  Redis [icon: aws-elasticache]\n}\n\nUsers > CDN: cache miss\nCDN > ALB\nALB > EC2, Redis\nEC2 > RDS: sql",
    cheats: [
      { t: "Node [icon: x]", d: "Explicit icon by id" },
      { t: "[color: green]", d: "Tints the node box" },
      { t: "group { … }", d: "Braced block becomes a Lumagram container" },
      { t: "A > B: label", d: "Eraser arrow form" },
      { t: "A > B, C, D", d: "Fan-out to several targets on one line" },
    ],
  },
  mermaid: {
    name: "mermaid flowchart",
    note: "Flowcharts from your repo render as-is — node shapes, subgraphs and dotted links included. Useful when the diagram already lives in a README.",
    code: "flowchart LR\n  U([Users]) --> CDN[CloudFront]\n  subgraph prod\n    ALB[ALB] --> EC2[EC2]\n    EC2 --> RDS[(RDS)]\n    EC2 --> REDIS[(Redis)]\n  end\n  CDN --> ALB\n  EC2 -.-> CW[CloudWatch]",
    cheats: [
      { t: "flowchart LR", d: "Direction header — LR, RL, TB, BT" },
      { t: "A[Label]", d: "Box; ([ ]) stadium, [( )] database, { } diamond" },
      { t: "A --> B", d: "Solid link; -.-> dotted, ==> thick" },
      { t: "subgraph … end", d: "Becomes a real Lumagram group container" },
    ],
  },
};
