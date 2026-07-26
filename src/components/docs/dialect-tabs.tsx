"use client";

import { useState } from "react";

/**
 * "Imported dialects" tab switcher for /docs (section 06). Ported from the
 * design export's DIALECTS data + tab state; copy corrected against the real
 * parser (src/lib/parser.ts): Mermaid `-->` is solid there, `==>` parses but
 * renders solid, etc.
 */

interface Dialect {
  key: string;
  label: string;
  name: string;
  note: string;
  code: string;
  cheats: { t: string; d: string }[];
}

const DIALECTS: Dialect[] = [
  {
    key: "native",
    label: "Native",
    name: "native arrow syntax",
    note: "The default, and what every canvas edit writes back. Chains, fan-outs and nestable containers.",
    code: `title Checkout path
Users (users) -> CDN (cloudfront)
vpc prod {
  ALB (alb) -> EC2 (ec2) -> RDS (rds)
}
CDN -> ALB : https
EC2 --> CloudWatch : logs [gray]`,
    cheats: [
      { t: "A -> B : label", d: "Arrow with an optional label" },
      { t: "Name (service)", d: "Icon by fuzzy nickname" },
      { t: "vpc Prod { … }", d: "Nestable container" },
      { t: "A -> B [red]", d: "Per-edge color" },
      { t: "title …", d: "Diagram title" },
    ],
  },
  {
    key: "eraser",
    label: "Eraser.io",
    name: "eraser.io dialect",
    note: "Paste an Eraser diagram-as-code file unchanged. Bracket properties, comma fan-outs and titles all parse.",
    code: `title Checkout path

Users [icon: users]
CDN [icon: aws-cloudfront, color: green]
ALB [icon: aws-elb]
EC2 [icon: aws-ec2]
RDS [icon: aws-rds]

Users > CDN: request
CDN > ALB, EC2`,
    cheats: [
      { t: "Node [icon: x]", d: "Explicit icon by id" },
      { t: "[color: red]", d: "Tints the node box and label" },
      { t: "A > B: label", d: "Eraser arrow form" },
      { t: "A > B, C, D", d: "Fan-out on one line" },
      { t: "title …", d: "Diagram title" },
    ],
  },
  {
    key: "mermaid",
    label: "Mermaid",
    name: "mermaid flowchart",
    note: "Flowcharts from your repo render as-is — node shapes, |labels|, & fan-outs, subgraphs and dotted links included.",
    code: `flowchart LR
  U([Users]) --> CDN[CloudFront]
  subgraph prod
    ALB[ALB] --> EC2[EC2]
    EC2 --> RDS[(RDS)]
  end
  CDN --> ALB
  EC2 -.-> CW[CloudWatch]`,
    cheats: [
      { t: "flowchart LR", d: "Direction — LR, RL, TB, BT" },
      { t: "A[Label]", d: "Box; ([ ]) stadium, [( )] db, { } diamond — all parse" },
      { t: "A --> B", d: "Solid here, unlike native; -.-> dotted, ==> parses too" },
      { t: "subgraph … end", d: "Becomes a real container" },
      { t: "%% comment", d: "Ignored, like # and //" },
    ],
  },
];

export function DialectTabs() {
  const [active, setActive] = useState("native");
  const d = DIALECTS.find((x) => x.key === active) ?? DIALECTS[0];

  return (
    <>
      <div className="ld-tabs" role="tablist" aria-label="Diagram dialects">
        {DIALECTS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`ld-tab-${t.key}`}
            aria-selected={t.key === active}
            aria-controls="ld-dialect-panel"
            className="ld-tab"
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        id="ld-dialect-panel"
        role="tabpanel"
        aria-labelledby={`ld-tab-${d.key}`}
        className="ld-card ld-split ld-split-half ld-dialect-card"
      >
        <div>
          <div className="ld-dialect-head">
            <span>{d.name}</span>
            <span>auto-detected</span>
          </div>
          <pre className="ld-pre ld-pre-sm ld-dialect-pre">
            <code>{d.code}</code>
          </pre>
        </div>
        <div className="ld-dialect-side">
          <p className="ld-note">{d.note}</p>
          <dl className="ld-cheats">
            {d.cheats.map((c) => (
              <div key={c.t} className="ld-cheat ld-rowhi">
                <dt>{c.t}</dt>
                <dd>{c.d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}
