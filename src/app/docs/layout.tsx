import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Lumagram Docs — the diagram language",
  description:
    "Everything the Lumagram compiler understands: nodes, icons, arrows, groups, styling, canvas editing and PNG export — plus the Mermaid and Eraser.io dialects it parses unchanged.",
  alternates: { canonical: "https://lumagram.luminary-dev.xyz/docs" },
  openGraph: {
    title: "Lumagram Docs — the diagram language",
    description:
      "From one arrow to a nested multi-region diagram: the whole Lumagram language in order, plus the two imported dialects and the gotchas.",
    url: "https://lumagram.luminary-dev.xyz/docs",
    siteName: "Lumagram",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lumagram Docs — the diagram language",
    description:
      "Nodes, icons, arrows, groups, styling, canvas editing and export — the whole Lumagram language in order.",
  },
};

export default function DocsLayout({ children }: { children: ReactNode }) {
  return children;
}
