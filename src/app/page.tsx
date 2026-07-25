import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Boxes,
  Layers,
  MoonStar,
  Palette,
  Shapes,
  Workflow,
} from "lucide-react";
import { Reveal } from "@/components/cover/reveal";
import { ThemeToggle } from "@/components/cover/theme-toggle";
import "./cover.css";

/* ------------------------------------------------------------------ */
/* Small server-side building blocks                                   */
/* ------------------------------------------------------------------ */

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[0.7rem] font-bold uppercase tracking-[0.09em] text-primary">
      <span
        aria-hidden="true"
        className="cover-chip-dot size-[5px] rounded-full bg-primary"
      />
      {children}
    </span>
  );
}

/** The brand slide-fill CTA: inverted pill, accent fill rises on hover. */
function LaunchPill({
  large = false,
  label = "Launch Lumagram",
}: {
  large?: boolean;
  label?: string;
}) {
  return (
    <Link
      href="/app"
      className={`group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-foreground font-bold text-background transition-transform duration-300 ${EASE} hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
        large ? "px-10 py-5 text-lg" : "px-6 py-3 text-sm"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 translate-y-full bg-primary transition-transform duration-300 ${EASE} group-hover:translate-y-0`}
      />
      <span className="relative z-10 transition-colors duration-300 group-hover:text-primary-foreground">
        {label}
      </span>
      <ArrowRight
        aria-hidden="true"
        className={`relative z-10 transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary-foreground ${
          large ? "size-5" : "size-4"
        }`}
      />
    </Link>
  );
}

/** Arrow between demo-diagram nodes. Points down on mobile, right on sm+. */
function FlowArrow() {
  return (
    <svg
      viewBox="0 0 40 12"
      aria-hidden="true"
      className="h-3 w-8 shrink-0 rotate-90 text-primary sm:rotate-0"
    >
      <path
        d="M1 6h30"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M31 1.6 39 6l-8 4.4z" fill="currentColor" />
    </svg>
  );
}

function DiagramNode({ src, label }: { src: string; label: string }) {
  return (
    <div className="flex w-[86px] shrink-0 flex-col items-center gap-1.5 rounded-xl border border-border bg-card px-2 py-3 shadow-sm dark:shadow-none">
      {/* Plain <img>: product icons are static SVGs under public/graphics */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" aria-hidden="true" className="size-8" />
      <span className="text-[11px] font-medium leading-none">{label}</span>
    </div>
  );
}

const HOW_CARDS = [
  {
    n: "01",
    title: "Type it",
    body: "A tiny DSL that reads like your architecture. Nodes, chains, groups — one line each.",
    code: ["Users -> API -> DB", "vpc Production { … }", "API [icon: aws-lambda]"],
  },
  {
    n: "02",
    title: "Draw it",
    body: "Drag nodes, connect edges, rename with a double-click. Every canvas edit syncs back to the text — capture it any time.",
    code: null,
  },
  {
    n: "03",
    title: "Ask AI",
    body: "Copy our ready-made prompt into ChatGPT or Claude, paste the answer straight in. Mermaid and Eraser syntax work natively too.",
    code: null,
  },
] as const;

const FEATURES = [
  {
    icon: Shapes,
    title: "7,900+ icons",
    body: "Official AWS, Azure and GCP asset packs plus devicon and brand logos — searchable by nickname.",
  },
  {
    icon: Workflow,
    title: "Auto-layout",
    body: "ELK layered layout — the engine class behind professional diagramming tools — routes every edge for you.",
  },
  {
    icon: Boxes,
    title: "Nested groups",
    body: "VPCs, subnets, regions and availability zones as real containers, nested as deep as you need.",
  },
  {
    icon: Palette,
    title: "Flow colors & focus",
    body: "Color individual edges, number the steps, and spotlight one flow while the rest fades back.",
  },
  {
    icon: MoonStar,
    title: "Dark mode built in",
    body: "The canvas, the icons and your exports all follow the theme — dark diagrams that actually look right.",
  },
  {
    icon: Layers,
    title: "PNG export",
    body: "Download exactly what you see — crisp, share-ready, and yours. No watermarks.",
  },
] as const;

/* Verified icon paths under public/graphics — do not rename without checking disk */
const DEMO_NODES = [
  { src: "/graphics/general/shapes/users01.svg", label: "Users" },
  { src: "/graphics/aws/service/AmazonCloudFront.svg", label: "CloudFront" },
] as const;

const DEMO_VPC_NODES = [
  {
    src: "/graphics/aws/resource/ElasticLoadBalancingApplicationLoadBalancer.svg",
    label: "ALB",
  },
  { src: "/graphics/aws/service/AmazonEC2.svg", label: "EC2" },
  { src: "/graphics/aws/service/AmazonRDS.svg", label: "RDS" },
] as const;

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function CoverPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      {/* ---------------------------------------------------- header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <a
            href="https://luminary-dev.xyz"
            target="_blank"
            rel="noreferrer"
            className="text-lg font-extrabold tracking-[-0.04em] text-foreground focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            Luminary<span className="text-primary">.</span>
          </a>
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <span className="text-sm font-semibold">Lumagram</span>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/app"
              className={`group hidden items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-all duration-300 ${EASE} hover:-translate-y-0.5 hover:shadow-[0_12px_30px] hover:shadow-primary/35 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 sm:inline-flex`}
            >
              Open studio
              <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ---------------------------------------------------- hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="cover-dots absolute inset-0" />
          <div
            aria-hidden="true"
            className="cover-glow absolute left-1/2 top-16 h-72 w-[42rem] max-w-full -translate-x-1/2"
          />
          <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 pb-20 pt-20 text-center sm:px-6 sm:pb-28 sm:pt-28">
            <Reveal>
              <Chip>A Luminary product · Free to use</Chip>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-7 text-5xl font-extrabold leading-[0.95] tracking-[-0.04em] md:text-7xl">
                Architecture diagrams
                <br />
                <span className="text-primary">from plain text.</span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Describe your system in a tiny DSL — or draw it, or let AI
                write it — and download a clean PNG. 7,900+ AWS, Azure, GCP
                and dev-tool icons. No accounts, no lock-in.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-10 flex flex-col items-center gap-4">
                <LaunchPill large />
                <a
                  href="#how"
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  See how it works
                  <ArrowDown aria-hidden="true" className="size-3.5" />
                </a>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <code className="mt-8 inline-block rounded-lg border border-border bg-muted px-4 py-2 font-mono text-xs text-muted-foreground sm:text-sm">
                Users -&gt; CloudFront -&gt; ALB -&gt; EC2 -&gt; RDS
              </code>
            </Reveal>
          </div>
        </section>

        {/* --------------------------------------------- demo vignette */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <Reveal>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm dark:shadow-none sm:p-10">
              <div className="flex flex-col items-center gap-8 lg:flex-row lg:gap-10">
                {/* DSL source */}
                <pre className="w-full min-w-0 flex-1 overflow-x-auto rounded-xl bg-muted p-5 font-mono text-[13px] leading-7">
                  <code>
                    <span className="text-foreground">Users</span>
                    <span className="text-muted-foreground"> [icon: users]</span>
                    {"\n"}
                    <span className="text-foreground">CloudFront</span>
                    <span className="text-muted-foreground"> [icon: aws-cloudfront]</span>
                    {"\n"}
                    <span className="font-bold text-primary">vpc</span>
                    <span className="text-foreground"> Production </span>
                    <span className="text-primary">{"{"}</span>
                    {"\n"}
                    <span className="text-foreground">{"  ALB "}</span>
                    <span className="text-primary">-&gt;</span>
                    <span className="text-foreground"> EC2 </span>
                    <span className="text-primary">-&gt;</span>
                    <span className="text-foreground"> RDS</span>
                    {"\n"}
                    <span className="text-primary">{"}"}</span>
                    {"\n"}
                    <span className="text-foreground">Users </span>
                    <span className="text-primary">-&gt;</span>
                    <span className="text-foreground"> CloudFront </span>
                    <span className="text-primary">-&gt;</span>
                    <span className="text-foreground"> ALB</span>
                  </code>
                </pre>

                {/* text → diagram arrow */}
                <div
                  aria-hidden="true"
                  className="flex shrink-0 items-center justify-center"
                >
                  <ArrowRight className="hidden size-7 text-primary lg:block" />
                  <ArrowDown className="size-7 text-primary lg:hidden" />
                </div>

                {/* rendered mini diagram */}
                <div className="flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-2 sm:flex-row">
                  <DiagramNode {...DEMO_NODES[0]} />
                  <FlowArrow />
                  <DiagramNode {...DEMO_NODES[1]} />
                  <FlowArrow />
                  <div className="relative rounded-2xl border-2 border-dashed border-primary/40 p-3 pt-6">
                    <span className="absolute left-3 top-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.09em] text-primary">
                      vpc · Production
                    </span>
                    <div className="flex flex-col items-center gap-2 sm:flex-row">
                      <DiagramNode {...DEMO_VPC_NODES[0]} />
                      <FlowArrow />
                      <DiagramNode {...DEMO_VPC_NODES[1]} />
                      <FlowArrow />
                      <DiagramNode {...DEMO_VPC_NODES[2]} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* --------------------------------------------- three ways */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6">
          <Reveal className="flex flex-col items-center text-center">
            <Chip>Three ways to build</Chip>
            <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
              Pick your workflow. Or mix all three.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {HOW_CARDS.map((card, i) => (
              <Reveal key={card.n} delay={i * 80} className="h-full">
                <article
                  className={`flex h-full flex-col rounded-3xl border border-border bg-card p-7 shadow-sm transition-all duration-300 ${EASE} hover:-translate-y-[3px] hover:border-primary/40 dark:shadow-none`}
                >
                  <span className="font-mono text-sm font-bold text-primary">
                    {card.n}
                  </span>
                  <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {card.body}
                  </p>
                  {card.code && (
                    <pre className="mt-4 overflow-x-auto rounded-xl bg-muted p-4 font-mono text-xs leading-6 text-muted-foreground">
                      <code>{card.code.join("\n")}</code>
                    </pre>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* --------------------------------------------- feature grid */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <Reveal className="flex flex-col items-center text-center">
            <Chip>Everything included</Chip>
            <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
              Small tool. Serious diagrams.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 80} className="h-full">
                <article
                  className={`flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 ${EASE} hover:-translate-y-[3px] hover:border-primary/40 dark:shadow-none`}
                >
                  <span className="inline-flex size-9 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                    <f.icon aria-hidden="true" className="size-4.5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold tracking-[-0.01em]">
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {f.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* --------------------------------------------- final CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-primary/10 px-6 py-14 text-center sm:px-10 sm:py-20">
              <div
                aria-hidden="true"
                className="cover-glow absolute left-1/2 top-0 h-48 w-[36rem] max-w-full -translate-x-1/2"
              />
              <div className="relative">
                <h2 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
                  Start diagramming in seconds.
                </h2>
                <div className="mt-8 flex justify-center">
                  <LaunchPill large />
                </div>
                <p className="mt-6 font-mono text-xs uppercase tracking-[0.09em] text-muted-foreground">
                  free · no sign-up · exports are yours
                </p>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* ---------------------------------------------------- footer */}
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
