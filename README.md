# Cloud Diagram Creator

Describe your architecture in plain text and get a cloud architecture diagram you can download as a PNG. Covers **AWS, Azure, and Google Cloud in full**, plus dev tools, databases, git/CI, auth providers, socials, thousands of third-party brands, and general diagram shapes — 7,900+ icons total.

Built with Next.js (App Router), shadcn/ui, Poppins, React Flow (`@xyflow/react`), ELK layered auto-layout (elkjs, with dagre fallback) for hierarchy-aware node placement and collision-avoiding orthogonal edge routing, and `html-to-image` for PNG export.

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Diagram language

One statement per line; hit **Generate diagram** (or ⌘/Ctrl+Enter):

```
Users -> Route 53 [gray]
region us-east-1 {
  vpc Production VPC {
    subnet Public Subnet {
      ALB
    }
    subnet Private Subnet {
      Web Tier (ec2)
      RDS
    }
  }
}
Route 53 -> ALB -> Web Tier (ec2) [blue]
Web Tier (ec2) -> RDS [green]
Web Tier (ec2) --> CloudWatch : logs [violet]
```

| Syntax | Meaning |
| --- | --- |
| `A -> B -> C` | Connect services; every edge gets a step number in written order |
| `A --> B` | Dashed connection |
| `A <-> B` | Bidirectional connection |
| `A -> B : label` | Label the connection(s) on that line |
| `A -> B [red]` / `[#ff8800]` | Per-line arrow color override — arrows default to black (changeable via the Arrow color option) |
| `Checkout (lambda)` | Custom node name with an explicit service type |
| `vpc Prod { … }` | Nest resources in containers: `vpc`, `subnet`, `region`, `az`, `account`, `cloud`, `cluster`, `sg`, `group` (nestable) |
| `# comment` or `// comment` | Ignored |
| `A > B: label` | Eraser-style syntax also works: `>` connectors, labels after the target |
| `Node [icon: github-actions]` | Explicit icon attribute; `[icon: x, color: red]` also tints the node |
| `A > B, C, D` | Fan-out: connects A to each target |
| `A ..> B` | Dotted connection |
| Mermaid flowcharts | `flowchart LR`, `A[Label] --> B`, `-.->` dotted, `-->|label|`, `subgraph … end` — auto-detected |

Names are fuzzy-matched across all providers and thousands of aliases (`alb`, `cosmos db`, `gke`, `postgres`, `github actions`, `auth0`, `stripe`, …). Unknown names fall back to a generic icon with a warning.

Canvas: drag nodes to fine-tune (snap-to-grid), Shift-click or Shift-drag to select several nodes and use the alignment/distribution toolbar, toggle workflow step numbers (off by default), pick the default arrow color (black) and arrow style (smooth/straight/curved/step), click any icon to add or remove a box around it (arrows anchor to the icon by default, or to the box when boxed), switch layout direction, then **Download PNG**. The Icons tab has search plus filters (AI / AWS / Azure / GCP / General / Dev / Brands) with Show-more pagination over the full catalog; the AI filter surfaces OpenAI, Claude, Gemini, Copilot, Mistral, Ollama, and every cloud AI/ML service.

## Graphics assets

Everything lives in `public/graphics/`:

| Folder | Contents | Source |
| --- | --- | --- |
| `aws/` | 770 icons — every architecture service, resource, category, and group icon, current to AWS's April 30 2026 release | official AWS asset package + `aws-icons` npm |
| `azure/` | 1,278 icons — official Azure Public Service Icons (V21) + Azure docs/Stack/patterns sets | Microsoft / benc-uk icon-collection |
| `gcp/` | 253 icons — the full official Google Cloud icon set + newer products | Google / gcp-icons npm |
| `dev/` | 578 icons — languages, frameworks, databases, git/GitHub/GitLab, Cloudflare, k8s… | devicon |
| `brands/` | 3,452 icons — socials, auth, SaaS, payments, and other third parties (brand-colored) | simple-icons |
| `general/` + AWS generic resources | 1,600+ icons — actors, devices, shapes, charts, generic diagram elements | AWS resource set + Azure patterns |
| `arrows/` | solid/dashed/bidirectional line + arrowhead SVGs | authored |

Regenerate the searchable manifest after adding icons: `node scripts/build-manifest.mjs`.
Key modules: catalog/aliases in `src/lib/catalog.ts`, DSL parser in `src/lib/parser.ts`, nested ELK layout in `src/lib/elk-layout.ts` (dagre fallback in `src/lib/layout.ts`).

The header has a light/dark mode toggle; the default black arrows automatically flip to light in dark mode.
