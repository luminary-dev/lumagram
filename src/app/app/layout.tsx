import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lumagram Studio — build your diagram",
  description:
    "The Lumagram editor: describe your architecture in text, draw it visually, or paste Mermaid / Eraser syntax — then export a clean PNG.",
  alternates: { canonical: "https://lumagram.luminary-dev.xyz/app" },
};

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
