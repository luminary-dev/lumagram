# Lumagram

**Architecture diagrams from text, drawing, or AI — downloadable as clean PNGs.**

Live: **https://lumagram.luminary-dev.xyz** · A product of [Luminary](https://luminary-dev.xyz), a full-service digital studio.

Describe a system in a few lines of text (three dialects supported), draw it with the mouse, or let an AI write the diagram for you — then fine-tune on the canvas and export exactly what you see.

## Features

- **Three input languages, auto-detected and mixable**
  - Native arrow syntax: `Users -> ALB -> EC2 : traffic`, `-->` dashed, `..>` dotted, `<->` bidirectional, fan-outs
  - Eraser.io dialect: `Node [icon: aws-ec2, color: red, label: "…"]`, `A > B: label`, `title …`
  - Mermaid flowcharts: `flowchart LR`, node shapes, `subgraph … end`, `-.->`
- **8,000+ icons** — the official AWS, Azure, and Google Cloud service icons; databases; AI/ML (OpenAI, Claude, Gemini, PyTorch, HuggingFace, vector DBs); frontend frameworks; auth & security, including cloud-security and zero-trust vendors (Wiz, Upwind, CrowdStrike, Zscaler, Twingate…); git/CI; protocol servers (SFTP, SMTP, VPN, SSH); SaaS brands; and generic shapes — searchable with provider and AI filters
- **Smart layout** — ELK layered engine: hierarchy-aware nested groups (VPC/subnet/region/az/account/cluster/sg), collision-avoiding orthogonal edge routing, inline label placement; dagre fallback
- **Visual editing with two-way code sync** — drag icons from the palette, draw arrows between nodes, double-click/right-click a label to rename or an icon to swap it, Backspace to delete; every edit rewrites the text (toggleable)
- **Readable at scale** — flow-color legend to isolate one flow, node spotlight, edge isolation, draggable edge labels that reroute arrows, alignment/distribution toolbar, step numbering
- **Styling controls** — arrow color/shape/line-style, box colors, per-line `[color]` overrides, light/dark themes (icons adapt automatically)
- **PNG export** of exactly what's on canvas — no watermarks, no connection dots
- **AI-assisted authoring** — a copy-ready prompt (Guide tab) teaches ChatGPT/Claude/Gemini the syntax so their output pastes straight in
- **Responsive** — side-by-side on desktop, stacked canvas-over-editor on tablet and mobile

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # production build
```

The in-app **Guide** tab is the full manual: quick start, visual editing, the AI prompt, all three syntaxes, groups, colors, and large-diagram tools.

## Syntax at a glance

```
title My Platform
Users -> Route 53
region us-east-1 {
  vpc Production {
    subnet Private {
      Web (ec2)
      RDS
    }
  }
}
Route 53 -> Web (ec2) : traffic
Web (ec2) --> CloudWatch : logs [gray]
```

| Syntax | Meaning |
| --- | --- |
| `A -> B : label` | Arrow with optional label (steps numbered in written order) |
| `A --> B` / `A ..> B` / `A <-> B` | Dashed / dotted / bidirectional |
| `A > B, C, D` | Eraser-style fan-out |
| `Name (service)` / `Name [icon: x]` | Icon by type / explicit icon; `[color: red]` tints the node |
| `vpc Prod { … }` | Nestable groups: vpc, subnet, region, az, account, cloud, cluster, sg, group |
| `A -> B [red]` / `[#ff8800]` | Arrow color for one line |
| `flowchart LR` … | Mermaid input, auto-detected |
| `#`, `//`, `%%` | Comments |

## Architecture

| Module | Role |
| --- | --- |
| `src/lib/parser.ts` | One parser for all three dialects → nodes/groups/edges with source-line tracking |
| `src/lib/catalog.ts` | Icon catalog: curated aliases + generated manifest, fuzzy resolution, search, AI filter, dark-variant swap |
| `src/lib/elk-layout.ts` | ELK layered layout (compound groups, orthogonal routed edges, label placement) |
| `src/lib/layout.ts` | dagre fallback + handle fan-out |
| `src/lib/serialize.ts` | Canvas → DSL (powers two-way sync and Capture) |
| `src/components/diagram-canvas.tsx` | React Flow canvas: focus tools, alignment, drag-drop, inline editors, icon picker, export |
| `public/graphics/` | All 8,000+ SVGs by provider; `_dark/` holds generated dark-theme variants |

**Icon pipeline** — after adding SVGs under `public/graphics/`:

```bash
node scripts/build-manifest.mjs        # regenerates the searchable manifest
node scripts/build-dark-variants.mjs   # regenerates dark-mode variants
```

Icon sources: official AWS / Azure / Google Cloud service icons via IcePanel's [aws-icons.com](https://aws-icons.com) / [az-icons.com](https://az-icons.com) / [gcpicons.com](https://gcpicons.com) mirrors (icons owned by the respective vendors), devicon, simple-icons (brand-colored), gilbarbara/logos.

## License

MIT © [Luminary](https://luminary-dev.xyz) — see [LICENSE](LICENSE). Icon assets remain property of their respective owners.
