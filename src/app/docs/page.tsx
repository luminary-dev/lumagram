import Link from "next/link";
import { ArrowRight, Move, GitBranch, Type, Download } from "lucide-react";
import { Reveal } from "@/components/docs/reveal";
import { DocsThemeToggle } from "@/components/docs/theme-toggle";
import { DialectTabs } from "@/components/docs/dialect-tabs";
import { DocsToc } from "@/components/docs/toc";
import { ScrollBlur } from "@/components/scroll-blur";
import {
  DNode,
  DEdge,
  DEdgeDown,
  DGroup,
  DFlow,
  DStack,
  DCanvas,
  DExample,
} from "@/components/docs/diagram";
import "./docs.css";

/**
 * /docs — "Everything the compiler understands."
 * Faithful port of the "Lumagram Docs.dc.html" design export, with copy
 * checked against the real parser (src/lib/parser.ts) and studio UI
 * (src/app/app/page.tsx). Server component; interactivity (theme toggle,
 * scroll reveals, dialect tabs) lives in small client islands.
 */

const SECTIONS = [
  { href: "#what", label: "What this is", n: "01" },
  { href: "#start", label: "First diagram", n: "02" },
  { href: "#nodes", label: "Boxes & icons", n: "03" },
  { href: "#arrows", label: "Arrows", n: "04" },
  { href: "#groups", label: "Groups", n: "05" },
  { href: "#style", label: "Colour & focus", n: "06" },
  { href: "#recipes", label: "Copy-paste recipes", n: "07" },
  { href: "#dialects", label: "Other syntaxes", n: "08" },
  { href: "#walkthrough", label: "Full walkthrough", n: "09" },
  { href: "#canvas", label: "Editing & export", n: "10" },
  { href: "#shortcuts", label: "Shortcuts", n: "11" },
  { href: "#glossary", label: "Plain-English glossary", n: "12" },
  { href: "#faq", label: "Questions & fixes", n: "13" },
  { href: "#contact", label: "Still stuck?", n: "14" },
];

/* Copy-paste starters. Each is a whole working file — the point is that a
   reader with no cloud background can paste one and immediately have something
   on screen, then change the words. */
const RECIPES = [
  {
    title: "A website with a database",
    blurb:
      "The most common shape there is. Someone visits your site, the site reads and writes data.",
    code: "Visitors (users) -> Website (nextjs) -> Database (postgres)",
  },
  {
    title: "Adding a cache and backups",
    blurb:
      "A cache remembers recent answers so the database is asked less often. Backups copy the data somewhere safe overnight.",
    code:
      "Visitors (users) -> Website (nextjs)\nWebsite -> Cache (redis) : fast lookups\nWebsite -> Database (postgres) : everything else\nDatabase --> Backups (s3) : nightly [gray]",
  },
  {
    title: "Signing in and paying",
    blurb:
      "Two jobs handed to outside companies rather than built yourself — a login provider and a payments provider.",
    code:
      "Visitors (users) -> App (nextjs)\nApp -> Login (auth0) : sign in [blue]\nApp -> Payments (stripe) : charge card [violet]\nApp -> Database (postgres)",
  },
  {
    title: "Grouping things that live together",
    blurb:
      "Braces draw a box around whatever is inside them. Useful for showing what runs where.",
    code:
      "Visitors (users) -> Gateway (api)\ncloud aws {\n  Gateway -> Worker (lambda)\n  Worker -> Store (s3)\n}",
  },
];

/* Everything the app responds to. Written out because a non-technical reader
   will not guess that F2 renames or that L locks the canvas. */
const SHORTCUTS = [
  { keys: "⌘ / Ctrl + Enter", what: "Draw the diagram from whatever is in the text box" },
  { keys: "⌘ / Ctrl + Z", what: "Undo the last change" },
  { keys: "Double-click a name", what: "Rename that box" },
  { keys: "F2", what: "Same as double-clicking — rename the selected box" },
  { keys: "i", what: "Change the icon on the selected box" },
  { keys: "Backspace", what: "Delete whatever is selected" },
  { keys: "L", what: "Lock the layout so dragging the canvas cannot move things" },
  { keys: "Shift + click", what: "Select several boxes, which reveals the align tools" },
  { keys: "Drag from a box's dot", what: "Draw a new arrow to another box" },
];

/* Plain-English definitions. Assume the reader has never touched a cloud
   console and has no idea what any of these acronyms stand for. */
const GLOSSARY = [
  { t: "Box (node)", d: "One thing in your system — a website, a database, a person. Anything you name becomes one." },
  { t: "Arrow (edge)", d: "A line between two boxes meaning \"this talks to that\". The arrowhead shows which direction." },
  { t: "Group / container", d: "A box drawn around other boxes, to show they belong together or run in the same place." },
  { t: "Cloud", d: "A company that rents you computers over the internet. The big three are Amazon (AWS), Microsoft (Azure) and Google (GCP)." },
  { t: "Region", d: "Which part of the world those rented computers physically sit in — for example London or Virginia." },
  { t: "VPC", d: "Virtual Private Cloud. A fenced-off private network inside your cloud account, so your things can talk to each other but not to strangers." },
  { t: "Subnet", d: "A smaller fenced area inside a VPC. Usually one for things the public may reach, one for things only you may reach." },
  { t: "Load balancer", d: "Stands in front of several identical servers and spreads incoming visitors across them, so no single one is overwhelmed." },
  { t: "CDN", d: "Content Delivery Network. Keeps copies of your images and pages in many countries so they load quickly wherever the visitor is." },
  { t: "Cache", d: "A small, very fast store of recent answers, so the slow thing behind it gets asked less often." },
  { t: "Queue", d: "A waiting line for jobs. Work is dropped in at one end and picked up later at the other, so nothing is lost at busy times." },
  { t: "Icon nickname", d: "The short word in brackets, like (postgres). It is how you tell Lumagram which logo to put on a box." },
  { t: "Syntax", d: "The rules for how you write the lines. Lumagram understands three sets of rules and works out which you are using." },
  { t: "Layout engine", d: "The part that decides where every box goes and how the arrows bend, so you never position anything by hand. Ours is called ELK." },
  { t: "PNG", d: "A picture file. The kind you can drop into a document, a slide deck or a chat message." },
];

/* Built up one line at a time in the walkthrough section. Each step shows the
   line added and what it changes about the picture. */
const WALKTHROUGH = [
  {
    n: "01",
    line: "title Checkout path",
    body: "A title is optional and never becomes a node — it just labels the frame on export.",
  },
  {
    n: "02",
    line: "Users -> CDN (cloudfront)",
    body: "Two nodes and the first edge. Users resolves on its own; CDN takes an explicit nickname so it gets the CloudFront mark rather than a guess.",
  },
  {
    n: "03",
    line: "cloud aws { region us-east-1 { … } }",
    body: "Containers open before anything needs to live in them. Nesting is by brace, not indentation — the indentation here is purely for humans.",
  },
  {
    n: "04",
    line: "subnet public { ALB (alb) }",
    body: "A public subnet holding just the load balancer. One node in a container is a perfectly normal thing to write.",
  },
  {
    n: "05",
    line: "ALB -> EC2 (ec2) -> RDS (rds) : sql",
    body: "A chain inside the private subnet. The label attaches to the last hop only — EC2 → RDS — because a colon binds to the edge it follows.",
  },
  {
    n: "06",
    line: "EC2 ..> CloudWatch (cloudwatch) : metrics [gray]",
    body: "A dotted, greyed side channel. It crosses out of the subnet to a node declared at cloud level, which is legal — names are global.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Open the studio",
    body: "No account, no project to create. The editor is the landing state, and your draft autosaves in this browser.",
  },
  {
    n: "02",
    title: "Type an arrow",
    body: "Left pane, Builder tab. Hit Generate diagram — or ⌘/Ctrl + Enter — and the layout engine does the rest.",
  },
  {
    n: "03",
    title: "Export PNG",
    body: "Download PNG in the top bar. You get the frame as shown, no watermark.",
  },
];

const NODE_PREVIEW = [
  { src: "/graphics/general/shapes/users01.svg", label: "Users", nick: "users" },
  { src: "/graphics/aws/Networking-Content-Delivery/CloudFront.svg", label: "CDN", nick: "cloudfront" },
  { src: "/graphics/aws/Networking-Content-Delivery/Elastic-Load-Balancing.svg", label: "Public ALB", nick: "alb" },
  { src: "/graphics/aws/Database/RDS.svg", label: "Store", nick: "rds" },
];

/* `kind`/`label` drive the drawn sample in the third column — the forms that
   can't be shown as a single edge (fan-out, cycles) get their own example
   below the table instead. */
const ARROWS: {
  t: string;
  d: string;
  kind?: "solid" | "dashed" | "dotted" | "bi" | "reverse";
  label?: string;
}[] = [
  { t: "A -> B", d: "Solid directed edge. Chain freely: A -> B -> C -> D.", kind: "solid" },
  {
    t: "A -> B : label",
    d: "Labels the edge — everything after the first colon outside brackets.",
    kind: "solid",
    label: "https",
  },
  { t: "A --> B", d: "Dashed — conventionally async, queued, or best-effort.", kind: "dashed" },
  { t: "A ..> B", d: "Dotted — telemetry, logs, side channels.", kind: "dotted" },
  {
    t: "A <-> B",
    d: "Bidirectional, arrowheads both ends. <> works too; <--> is the dashed form.",
    kind: "bi",
  },
  {
    t: "A <- B",
    d: "Reversed — the arrowhead points back at A. <-- is the dashed form.",
    kind: "reverse",
  },
  { t: "A -> B, C, D", d: "Fan-out: one source, several targets. Comma lists work on the source side too." },
  { t: "A -> B -> A", d: "Cycles are legal; ELK routes around the loop." },
];

const CONTAINER_KINDS = ["vpc", "subnet", "region", "az", "account", "cloud", "cluster", "sg", "group"];

const STYLE_ROWS = [
  { t: "A -> B [red]", d: "Named color on one line's arrows — red, orange, amber, yellow, green, teal, cyan, blue, indigo, violet, purple, pink, gray, black." },
  { t: "A -> B [#ff8800]", d: "Any hex works too." },
  { t: "A -> B : label [color: blue]", d: "Eraser-style color attribute on a labeled edge." },
  { t: "Risky DB [icon: rds, color: red]", d: "Tints a node's box and label without touching its icon." },
  { t: "# comment", d: "Ignored. // and %% work too, so pasted files stay valid." },
];

const CANVAS_CARDS = [
  {
    icon: Move,
    title: "Drag to fine-tune",
    body: "Nodes snap to the grid and their arrows re-route live. Press L to lock the layout so panning can't move anything; ⌘/Ctrl + Z undoes.",
  },
  {
    icon: GitBranch,
    title: "Draw edges by hand",
    body: "Hover a node and pull from its dot to another node; the matching arrow line appears in the source.",
  },
  {
    icon: Type,
    title: "Double-click to rename",
    body: "Double-click or right-click a label (or press F2) to rename, or an icon (i) to swap it. Renames propagate to every arrow referencing that node.",
  },
  {
    icon: Download,
    title: "PNG export",
    body: "Exports exactly the frame you see — theme-aware, no watermark. Select and press Backspace to delete anything first.",
  },
];

const GOTCHAS = [
  {
    q: "Do I need to know what any of these services are?",
    a: "No. Type ordinary words — Website, Database, Payments — and you get labelled boxes. The service nicknames in brackets only change which logo appears; the diagram works perfectly well without any of them.",
  },
  {
    q: "Nothing happened when I typed",
    a: "The picture is drawn when you ask for it, not as you type. Press Generate diagram, or ⌘/Ctrl + Enter.",
  },
  {
    q: "My icon didn't appear",
    a: "The nickname matched nothing, so the box kept a generic icon and a warning names the miss. Try the short, common name — ec2, alb, postgres — rather than a full product title. Or pick one by hand: double-click the icon and search.",
  },
  {
    q: "A word I used turned into a box by mistake",
    a: "Every name in an arrow line becomes a box, so a stray word makes a stray box. Delete the word, or start the line with # to turn it into a note the compiler ignores.",
  },
  {
    q: "Everything moved when I pressed Generate",
    a: "Generate re-runs the automatic layout, so anything you dragged by hand is recalculated. Do your hand-tidying last — or press L to lock the layout, and ⌘/Ctrl + Z to undo.",
  },
  {
    q: "My Mermaid file came out flat",
    a: "Only subgraph blocks become containers. Mermaid has no concept of a VPC, so add native vpc or subnet blocks after importing.",
  },
  {
    q: "The exported image is cut off",
    a: "Export captures the canvas exactly as shown. Press Fit view first so the whole diagram is in frame — or zoom into one area deliberately for a close-up.",
  },
  {
    q: "Is my diagram sent anywhere?",
    a: "No. Everything runs in your browser and your draft is saved in this browser only. Nothing is uploaded, and there is no account to create.",
  },
  {
    q: "How do I share it with someone?",
    a: "Download the PNG and send that, or copy the text of your diagram — the text is the whole thing, so anyone who pastes it into the studio sees exactly what you see.",
  },
]

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div className="ld-kicker">{children}</div>;
}

export default function DocsPage() {
  return (
    <div className="ld-root">
      {/* Ambient frosted-glass backdrop: heavily blurred brand-tinted blobs. */}
      <div className="aurora" aria-hidden="true">
        <span className="aurora-blob aurora-1" />
        <span className="aurora-blob aurora-2" />
        <span className="aurora-blob aurora-3" />
        <span className="aurora-blob aurora-4" />
      </div>

      {/* Progressive blur band under the 60px header, fades in on scroll. */}
      <ScrollBlur top={60} />

      <header className="ld-header">
        <div className="ld-container ld-header-inner">
          <Link href="/" className="ld-wordmark">
            Luminary<span>.</span>
          </Link>
          <span className="ld-header-divider" aria-hidden="true" />
          <Link href="/" className="ld-crumb">
            lumagram
          </Link>
          <span className="ld-crumb-muted">/ docs</span>
          <div className="ld-header-actions">
            <DocsThemeToggle />
            <Link href="/app" className="ld-btn-primary">
              Open studio
              <ArrowRight aria-hidden size={14} />
            </Link>
          </div>
        </div>
      </header>

      <section className="ld-hero">
        <div aria-hidden="true" className="ld-dots" />
        <div className="ld-container ld-hero-inner">
          <Reveal>
            <Eyebrow>how to use lumagram · 0 to hero</Eyebrow>
          </Reveal>
          <Reveal delay={60}>
            <h1 className="ld-h1">Everything the compiler understands.</h1>
          </Reveal>
          <Reveal delay={120}>
            <p className="ld-lede">
              Start with one arrow and finish with a nested multi-region diagram. This page walks
              the whole language in order — nodes, icons, arrows, groups, styling, canvas editing
              and export — plus the two imported dialects and the mistakes that trip people up.
            </p>
          </Reveal>
          <Reveal delay={180}>
            <nav className="ld-chips" aria-label="Jump to section">
              {SECTIONS.map((s) => (
                <a key={s.href} href={s.href} className="ld-chip">
                  <strong>{s.n}</strong>
                  {s.label}
                </a>
              ))}
            </nav>
          </Reveal>
        </div>
      </section>

      <div className="ld-container ld-body">
        <aside className="ld-aside">
          <div className="ld-aside-sticky">
            <div className="ld-aside-label">on this page</div>
            <DocsToc sections={SECTIONS.map(({ href, label }) => ({ href, label }))} />
            <Link href="/app" className="ld-pill">
              <span className="ld-pill-fill" aria-hidden="true" />
              <span className="ld-pill-label">Try it now</span>
              <ArrowRight aria-hidden size={14} className="ld-pill-arrow" />
            </Link>
          </div>
        </aside>

        <main className="ld-main">
          {/* 01 · what this is */}
          <section id="what" className="ld-section">
            <Reveal>
              <Eyebrow>01 · what this is</Eyebrow>
              <h2 className="ld-h2">You describe it. Lumagram draws it.</h2>
              <p className="ld-p">
                An <strong>architecture diagram</strong> is a picture of how the
                parts of a piece of software fit together — which piece talks to
                which. People draw them to explain a system to somebody new, to
                plan a change before making it, or to put a clear picture in a
                document.
              </p>
              <p className="ld-p">
                Normally you would drag boxes around in a drawing tool and lose
                an afternoon nudging them into line. Here you write one sentence
                per connection, press a button, and the finished picture appears
                — evenly spaced, with the arrows routed for you and the right
                logos already attached.
              </p>
            </Reveal>

            <Reveal>
              <DExample
                head="this is a complete diagram"
                code={"Visitors -> Website -> Database"}
                caption="Three ordinary words and two arrows. Nothing was installed, nothing was positioned by hand, and no account was created."
              >
                <DNode service="users" label="Visitors" />
                <DEdge />
                <DNode service="nextjs" label="Website" />
                <DEdge />
                <DNode service="postgres" label="Database" />
              </DExample>
            </Reveal>

            <Reveal>
              <h3 className="ld-h3">You do not need to be technical</h3>
              <p className="ld-p">
                Nothing here assumes you know what a load balancer is. Type
                plain words — <code>Website</code>, <code>Payments</code>,{" "}
                <code>Customers</code> — and you get labelled boxes. Lumagram
                quietly tries to match each name against a library of 7,800+
                official logos, so <code>Database</code> tends to arrive wearing
                a database icon. When it doesn&apos;t recognise a word, you
                simply get a clean labelled box, which is a perfectly good
                diagram.
              </p>
              <p className="ld-p">
                Any term you don&apos;t recognise in this page is explained in
                plain English in the{" "}
                <a className="ld-ul" href="#glossary">
                  glossary
                </a>
                , and section{" "}
                <a className="ld-ul" href="#recipes">
                  07
                </a>{" "}
                has finished examples you can paste in and edit.
              </p>
            </Reveal>

            <Reveal>
              <div className="ld-steps">
                <div className="ld-step">
                  <span className="ld-step-n">no install</span>
                  <h3>It runs in this browser</h3>
                  <p>
                    There is nothing to download and nothing to set up. The page
                    you are reading and the studio are the whole product.
                  </p>
                </div>
                <div className="ld-step">
                  <span className="ld-step-n">no account</span>
                  <h3>Nothing is uploaded</h3>
                  <p>
                    Your diagram never leaves your machine. The draft is saved in
                    this browser, so closing the tab does not lose your work.
                  </p>
                </div>
                <div className="ld-step">
                  <span className="ld-step-n">no lock-in</span>
                  <h3>The text is the file</h3>
                  <p>
                    Your diagram is a few lines of plain text. Copy them into a
                    document or a repo; anyone who pastes them back sees exactly
                    what you saw.
                  </p>
                </div>
              </div>
            </Reveal>
          </section>

          {/* 02 · first diagram */}
          <section id="start" className="ld-section">
            <Reveal>
              <Eyebrow>02 · first diagram</Eyebrow>
              <h2 className="ld-h2">One arrow is a valid diagram.</h2>
              <p className="ld-p">
                Open the studio and type into the left pane. Hit <strong>Generate diagram</strong>{" "}
                (or <code>⌘/Ctrl + Enter</code>) and the canvas lays itself out — your draft
                autosaves in the browser, so there is nothing to save. Everything below is optional
                sugar on top of this one line.
              </p>
            </Reveal>
            <Reveal>
              <DExample
                head="the shortest useful file"
                code={"Users -> API -> Postgres"}
                caption="Three names and two arrows. No icons were requested, so the compiler fuzzy-matched each name against the catalog and found marks for all three."
              >
                <DNode service="users" label="Users" />
                <DEdge />
                <DNode service="api-gateway" label="API" />
                <DEdge />
                <DNode service="postgres" label="Postgres" />
              </DExample>
            </Reveal>
            <Reveal>
              <p className="ld-p">
                Note what you did <em>not</em> have to write: no node
                declarations, no icon ids, no positions, no layout hints. A name
                that appears in an arrow becomes a node, and the layout engine
                decides where it goes. Everything in the rest of this page is
                optional detail layered on top of that one line.
              </p>
            </Reveal>
            <Reveal>
              <div className="ld-steps">
                {STEPS.map((s) => (
                  <div key={s.n} className="ld-step">
                    <span className="ld-step-n">{s.n}</span>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </section>

          {/* 03 · boxes & icons */}
          <section id="nodes" className="ld-section">
            <Reveal>
              <Eyebrow>03 · boxes &amp; icons</Eyebrow>
              <h2 className="ld-h2">Naming a thing creates it.</h2>
              <p className="ld-p">
                Any word that appears in an arrow becomes a node. To attach an icon, put a nickname
                in parentheses — resolution is fuzzy across 7,800+ icons, so <code>rds</code>,{" "}
                <code>database</code> and <code>db</code> land on the same official mark, while{" "}
                <code>postgres</code> or <code>github</code> pick their own logos. Prefer an exact
                pick? <code>Name [icon: x]</code> is explicit. Icons that would vanish on a dark
                canvas swap to generated dark variants automatically, so exports follow your theme.
              </p>
            </Reveal>
            <Reveal>
              <div className="ld-card ld-split">
                <pre className="ld-pre ld-pre-sm">
                  <code>
                    {"Users (users)\nCDN (cloudfront)\nPublic ALB (alb)\nStore [icon: rds]\n\nUsers "}
                    <span className="ld-k">-&gt;</span>
                    {" CDN "}
                    <span className="ld-k">-&gt;</span>
                    {" Public ALB "}
                    <span className="ld-k">-&gt;</span>
                    {" Store"}
                  </code>
                </pre>
                <div className="ld-preview">
                  {NODE_PREVIEW.map((p) => (
                    <div key={p.nick} className="ld-prow">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.src} alt="" loading="lazy" />
                      <span className="ld-prow-label">{p.label}</span>
                      <code>{p.nick}</code>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </section>

          {/* 04 · arrows */}
          <section id="arrows" className="ld-section">
            <Reveal>
              <Eyebrow>04 · arrows</Eyebrow>
              <h2 className="ld-h2">Every edge form, in one table.</h2>
              <p className="ld-p">
                Chain as many hops as you like on one line. Edges are counted in the order you
                wrote them — flip on <strong>Step numbers</strong> in the studio to print that
                order on every arrow, which is usually the order a request actually travels.
              </p>
            </Reveal>
            <Reveal>
              <div className="ld-card">
                <div className="ld-card-head">every edge form, drawn</div>
                <dl className="ldg-arrows">
                  {ARROWS.map((a) => (
                    <div key={a.t} className="ldg-arrow-row ld-rowhi">
                      <dt>{a.t}</dt>
                      <div className="ldg-arrow-demo">
                        {a.kind ? (
                          <DEdge kind={a.kind} label={a.label} width={72} />
                        ) : (
                          <span className="ldg-arrow-na">see below</span>
                        )}
                      </div>
                      <dd>{a.d}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
            <Reveal>
              <p className="ld-p">
                The two forms that need more than one edge to show — fan-out and
                a labelled chain — look like this once compiled:
              </p>
            </Reveal>
            <Reveal>
              <DExample
                head="fan-out plus a labelled edge"
                code={
                  "Route53 (route53) -> ALB (alb)\nALB -> EC2 (ec2), Lambda (lambda)\nEC2 -> RDS (rds) : write"
                }
                caption="Line 2 fans one source out to two targets with a comma list — ALB reaches both branches, and only the EC2 branch continues to the database."
              >
                <DNode service="route53" label="Route53" />
                <DEdge />
                <DNode service="alb" label="ALB" />
                <DEdge />
                <DStack gap="lg" align="start">
                  <DFlow>
                    <DNode service="ec2" label="EC2" />
                    <DEdge label="write" />
                    <DNode service="rds" label="RDS" />
                  </DFlow>
                  <DNode service="lambda" label="Lambda" />
                </DStack>
              </DExample>
            </Reveal>
          </section>

          {/* 05 · groups */}
          <section id="groups" className="ld-section">
            <Reveal>
              <Eyebrow>05 · groups</Eyebrow>
              <h2 className="ld-h2">Real containers, nested as deep as you need.</h2>
              <p className="ld-p">
                Groups are layout objects, not decoration — ELK sizes and routes around them, so a
                subnet inside a VPC inside a region behaves the way it does in the console. Arrows
                can even point at a group itself.
              </p>
            </Reveal>
            <Reveal>
              <div className="ld-card ld-split ld-split-half">
                <pre className="ld-pre ld-pre-sm">
                  <code>
                    <span className="ld-kb">region</span>
                    {" us-east-1 "}
                    <span className="ld-k">{"{"}</span>
                    {"\n  "}
                    <span className="ld-kb">vpc</span>
                    {" prod "}
                    <span className="ld-k">{"{"}</span>
                    {"\n    "}
                    <span className="ld-kb">subnet</span>
                    {" public "}
                    <span className="ld-k">{"{"}</span>
                    {"\n      ALB (alb)\n    "}
                    <span className="ld-k">{"}"}</span>
                    {"\n    "}
                    <span className="ld-kb">subnet</span>
                    {" private "}
                    <span className="ld-k">{"{"}</span>
                    {"\n      EC2 (ec2) "}
                    <span className="ld-k">-&gt;</span>
                    {" RDS (rds)\n    "}
                    <span className="ld-k">{"}"}</span>
                    {"\n  "}
                    <span className="ld-k">{"}"}</span>
                    {"\n"}
                    <span className="ld-k">{"}"}</span>
                    {"\nALB "}
                    <span className="ld-k">-&gt;</span>
                    {" EC2"}
                  </code>
                </pre>
                <div className="ld-panel">
                  <div className="ld-panel-label">container keywords</div>
                  <ul className="ld-kws" style={{ listStyle: "none", margin: "12px 0 0", padding: 0 }}>
                    {CONTAINER_KINDS.map((c) => (
                      <li key={c}>
                        <code className="ld-kw">{c}</code>
                      </li>
                    ))}
                  </ul>
                  <p className="ld-panel-note">
                    Any other word before the brace makes a generic container. Edges may cross
                    container walls freely — reference a node by name from anywhere in the file.
                    Indentation is cosmetic; the braces are what nest.
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal>
              <p className="ld-p">
                That file compiles to genuinely nested boxes — a subnet inside a
                VPC inside a region — and the arrow from the public subnet to the
                private one crosses a container wall without any extra syntax:
              </p>
            </Reveal>
            <Reveal>
              <DCanvas caption="Containers are sized by their contents, so adding a node grows the box around it. The ALB → EC2 edge crosses two subnet boundaries and ELK routes around them.">
                <DGroup kind="region" name="us-east-1" tone="muted">
                  <DGroup kind="vpc" name="prod">
                    <DGroup kind="subnet" name="public" tone="muted">
                      <DNode service="alb" label="ALB" />
                    </DGroup>
                    <DEdge width={48} />
                    <DGroup kind="subnet" name="private" tone="muted">
                      <DFlow>
                        <DNode service="ec2" label="EC2" />
                        <DEdge width={48} />
                        <DNode service="rds" label="RDS" />
                      </DFlow>
                    </DGroup>
                  </DGroup>
                </DGroup>
              </DCanvas>
            </Reveal>
          </section>

          {/* 06 · colour & focus */}
          <section id="style" className="ld-section">
            <Reveal>
              <Eyebrow>06 · colour &amp; focus</Eyebrow>
              <h2 className="ld-h2">Make one flow the point of the picture.</h2>
            </Reveal>
            <Reveal>
              <div className="ld-card">
                <dl className="ld-rows">
                  {STYLE_ROWS.map((a) => (
                    <div key={a.t} className="ld-row ld-rowhi">
                      <dt>{a.t}</dt>
                      <dd>{a.d}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className="ld-p">
                Spotlighting is a canvas gesture, not syntax: click a node to fade everything but
                its connections, click an arrow to isolate it, and use the <strong>Flows</strong>{" "}
                legend when arrows carry multiple colors. Exporting while focused captures exactly
                that view.
              </p>
            </Reveal>
            <Reveal>
              <p className="ld-p">
                Colour is how you separate two paths through the same boxes. Here
                the read path and the write path share a load balancer, and the
                backup edge is deliberately pushed into the background:
              </p>
            </Reveal>
            <Reveal>
              <DExample
                head="two flows through one topology"
                code={
                  "ALB (alb) -> EC2 (ec2) : read [blue]\nEC2 -> Redis (redis) : hit [blue]\nEC2 -> RDS (rds) : write [green]\nRDS --> S3 (s3) : nightly backup [gray]"
                }
                caption="Same nodes, three colour-coded stories. Because the colours are per-line, the diagram stays readable even when one topology serves several flows."
              >
                <DNode service="alb" label="ALB" />
                <DEdge label="read" color="#3b82f6" />
                <DNode service="ec2" label="EC2" />
                {/* Both edges leave EC2, matching lines 2 and 3 of the source. */}
                <DStack gap="lg" align="start">
                  <DFlow>
                    <DEdge label="hit" color="#3b82f6" />
                    <DNode service="redis" label="Redis" />
                  </DFlow>
                  <DFlow>
                    <DEdge label="write" color="#22c55e" />
                    <DNode service="rds" label="RDS" />
                    <DEdge kind="dashed" label="backup" color="#9ca3af" />
                    <DNode service="s3" label="S3" />
                  </DFlow>
                </DStack>
              </DExample>
            </Reveal>
          </section>

          {/* 07 · copy-paste recipes */}
          <section id="recipes" className="ld-section">
            <Reveal>
              <Eyebrow>07 · copy-paste recipes</Eyebrow>
              <h2 className="ld-h2">Start from something that already works.</h2>
              <p className="ld-p">
                Each of these is a whole diagram, not a fragment. Copy one into
                the studio, press <strong>Generate diagram</strong>, then change
                the words to match your own system. Renaming{" "}
                <code>Website</code> to <code>Booking portal</code> is a
                perfectly good way to learn this.
              </p>
            </Reveal>

            {RECIPES.map((r) => (
              <Reveal key={r.title}>
                <div className="ld-card">
                  <div className="ld-card-head">{r.title}</div>
                  <p className="ld-recipe-blurb">{r.blurb}</p>
                  <pre className="ld-pre ld-pre-sm">
                    <code>{r.code}</code>
                  </pre>
                </div>
              </Reveal>
            ))}

            <Reveal>
              <p className="ld-p">
                Notice the small differences between them: a colon adds a label
                to an arrow, two dashes make it dashed, square brackets set a
                colour, and braces draw a box around a group. Those four things
                cover most diagrams anyone needs.
              </p>
            </Reveal>
          </section>

          {/* 08 · imported dialects */}
          <section id="dialects" className="ld-section">
            <Reveal>
              <Eyebrow>08 · other syntaxes</Eyebrow>
              <h2 className="ld-h2">Paste Mermaid or Eraser unchanged.</h2>
              <p className="ld-p">
                The parser sniffs the first few lines and switches dialect on its own — a{" "}
                <code>flowchart</code> or <code>graph</code> header means Mermaid. Useful when the
                diagram already lives in a README, or when you asked an LLM for Mermaid.
              </p>
            </Reveal>
            <Reveal>
              <DialectTabs />
            </Reveal>
          </section>

          {/* 09 · full walkthrough */}
          <section id="walkthrough" className="ld-section">
            <Reveal>
              <Eyebrow>09 · full walkthrough</Eyebrow>
              <h2 className="ld-h2">One real diagram, built line by line.</h2>
              <p className="ld-p">
                Everything above in one go. This is a three-tier checkout path
                inside a real account layout — a cloud, a region, a VPC, two
                subnets — written in the order you would actually type it. Each
                step below is the line added and what it does to the picture.
              </p>
            </Reveal>

            <Reveal>
              <div className="ld-card">
                <div className="ld-card-head">step by step</div>
                <dl className="ldg-steps-list">
                  {WALKTHROUGH.map((s) => (
                    <div key={s.n} className="ldg-step-row ld-rowhi">
                      <span className="ldg-step-n">{s.n}</span>
                      <div>
                        <code className="ldg-step-line">{s.line}</code>
                        <p className="ldg-step-body">{s.body}</p>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>

            <Reveal>
              <p className="ld-p">
                Put together, the whole file is nine lines — and this is the
                complete source, not an excerpt:
              </p>
            </Reveal>

            <Reveal>
              <DExample
                head="checkout-path.lg — the complete file"
                code={
                  "title Checkout path\n\nUsers -> CDN (cloudfront)\n\ncloud aws {\n  region us-east-1 {\n    vpc prod {\n      subnet public  { ALB (alb) }\n      subnet private {\n        ALB -> EC2 (ec2) -> RDS (rds) : sql\n      }\n    }\n  }\n  EC2 ..> CloudWatch (cloudwatch) : metrics [gray]\n}\n\nCDN -> ALB : https"
                }
                caption="Four levels of nesting, five services, and two edges that cross container walls — from nine lines of text and no coordinates anywhere."
              >
                <DNode service="users" label="Users" />
                <DEdge />
                <DNode service="cloudfront" label="CDN" />
                <DEdge label="https" />
                <DGroup kind="cloud" name="aws" tone="muted">
                  {/* CloudWatch sits outside the region, reached by an edge that
                      starts on EC2 two containers deeper. */}
                  <DStack align="center">
                    <DGroup kind="region" name="us-east-1" tone="muted">
                      <DGroup kind="vpc" name="prod">
                        <DGroup kind="subnet" name="public" tone="muted">
                          <DNode service="alb" label="ALB" />
                        </DGroup>
                        <DEdge width={48} />
                        <DGroup kind="subnet" name="private" tone="muted">
                          <DFlow>
                            <DNode service="ec2" label="EC2" />
                            <DEdge width={48} label="sql" />
                            <DNode service="rds" label="RDS" />
                          </DFlow>
                        </DGroup>
                      </DGroup>
                    </DGroup>
                    <DEdgeDown label="metrics" color="#9ca3af" />
                    <DNode service="cloudwatch" label="CloudWatch" />
                  </DStack>
                </DGroup>
              </DExample>
            </Reveal>

            <Reveal>
              <p className="ld-p">
                Two things worth noticing. The <code>metrics</code> edge is
                declared at cloud level but starts at a node buried two
                containers deep — names are global, so you never have to
                restructure the file to draw an edge. And nothing in the source
                says where anything goes; move a service between subnets by
                cutting one line, and the layout re-solves itself.
              </p>
            </Reveal>
          </section>

          {/* 10 · editing & export */}
          <section id="canvas" className="ld-section">
            <Reveal>
              <Eyebrow>10 · editing &amp; export</Eyebrow>
              <h2 className="ld-h2">Edit either side. The text stays the source of truth.</h2>
              <p className="ld-p">
                Drag a node, draw an edge, double-click to rename — with{" "}
                <strong>Sync edits to text</strong> on (the default), the left pane rewrites itself
                so you can copy the result back into your repo. Export gives you exactly the frame
                you see.
              </p>
            </Reveal>
            <Reveal>
              <div className="ld-canvas-grid">
                {CANVAS_CARDS.map((c) => (
                  <div key={c.title} className="ld-step ld-canvas-card">
                    <span className="ld-icon-chip">
                      <c.icon aria-hidden size={16} />
                    </span>
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </section>

          {/* 11 · shortcuts */}
          <section id="shortcuts" className="ld-section">
            <Reveal>
              <Eyebrow>11 · shortcuts</Eyebrow>
              <h2 className="ld-h2">Everything the studio responds to.</h2>
              <p className="ld-p">
                None of these are required — you can do all of it with the
                buttons on screen. They are here because nobody guesses that{" "}
                <code>L</code> locks the canvas.
              </p>
            </Reveal>
            <Reveal>
              <div className="ld-card">
                <dl className="ld-rows">
                  {SHORTCUTS.map((k) => (
                    <div key={k.keys} className="ld-row ld-rowhi">
                      <dt>{k.keys}</dt>
                      <dd>{k.what}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </section>

          {/* 12 · glossary */}
          <section id="glossary" className="ld-section">
            <Reveal>
              <Eyebrow>12 · plain-english glossary</Eyebrow>
              <h2 className="ld-h2">Every word on this page, explained.</h2>
              <p className="ld-p">
                Cloud documentation is full of acronyms that everybody pretends
                to know. Here is what each one actually means, in ordinary
                language. You do not need any of it to draw a diagram — it is
                here for when you meet the words elsewhere.
              </p>
            </Reveal>
            <Reveal>
              <div className="ld-card">
                <dl className="ld-rows">
                  {GLOSSARY.map((g) => (
                    <div key={g.t} className="ld-row ld-row-wide ld-rowhi">
                      <dt>{g.t}</dt>
                      <dd>{g.d}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </section>

          {/* 13 · questions & fixes */}
          <section id="faq" className="ld-section">
            <Reveal>
              <Eyebrow>13 · questions &amp; fixes</Eyebrow>
              <h2 className="ld-h2">If something looks wrong, it is probably one of these.</h2>
            </Reveal>
            <Reveal>
              <div className="ld-card">
                <dl className="ld-rows">
                  {GOTCHAS.map((g) => (
                    <div key={g.q} className="ld-row ld-row-wide ld-rowhi">
                      <dt>{g.q}</dt>
                      <dd>{g.a}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </section>

          {/* 14 · get in touch */}
          <section id="contact" className="ld-section">
            <Reveal>
              <Eyebrow>14 · still stuck?</Eyebrow>
              <h2 className="ld-h2">Ask us. A person will answer.</h2>
              <p className="ld-p">
                If something here didn&apos;t make sense, if a diagram
                won&apos;t come out the way you pictured it, or if you just want
                to tell us what you think — write to us. Questions from people
                who don&apos;t consider themselves technical are especially
                welcome; they are usually the ones that show us where the
                documentation is wrong.
              </p>
            </Reveal>
            <Reveal>
              <div className="ld-card ld-contact">
                <a className="ld-contact-mail" href="mailto:support@luminary-dev.xyz">
                  support@luminary-dev.xyz
                </a>
                <p className="ld-contact-note">
                  Support, questions, bug reports, feature requests, reviews and
                  general inquiries all go to the same place.
                </p>
              </div>
            </Reveal>
          </section>

          {/* CTA */}
          <section className="ld-section" aria-label="Get started">
            <Reveal>
              <div className="ld-cta">
                <h2>That&apos;s the whole language. Go use it.</h2>
                <div className="ld-cta-actions">
                  <Link href="/app" className="ld-pill ld-pill-lg">
                    <span className="ld-pill-fill" aria-hidden="true" />
                    <span className="ld-pill-label">Open the studio</span>
                    <ArrowRight aria-hidden size={18} className="ld-pill-arrow" />
                  </Link>
                  <Link href="/" className="ld-ul">
                    Back to overview
                  </Link>
                </div>
              </div>
            </Reveal>
          </section>
        </main>
      </div>

      <footer className="ld-footer">
        <p>
          <span className="ld-footer-brand">
            Luminary<span className="ld-dot">.</span>
          </span>{" "}
          &nbsp;lumagram docs · MIT · icon assets remain property of their owners
        </p>
        <span className="ld-footer-links">
          <a href="mailto:support@luminary-dev.xyz" className="ld-ul ld-footer-link">
            support@luminary-dev.xyz
          </a>
          <a
            href="https://luminary-dev.xyz"
            target="_blank"
            rel="noreferrer"
            className="ld-ul ld-footer-link"
          >
            luminary-dev.xyz
          </a>
        </span>
      </footer>
    </div>
  );
}
