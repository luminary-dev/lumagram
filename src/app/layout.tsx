import type { Metadata } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lumagram.luminary-dev.xyz"),
  title: "Lumagram — architecture diagrams from text, drawing, or AI",
  description:
    "Describe your architecture in text — or draw it — and download a clean diagram. 8,000+ AWS, Azure, GCP, dev-tool and SaaS icons. A product by Luminary.",
  openGraph: {
    title: "Lumagram",
    description:
      "Architecture diagrams from text, drawing, or AI — with 8,000+ cloud and dev icons. A product by Luminary.",
    url: "https://lumagram.luminary-dev.xyz",
    siteName: "Lumagram",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lumagram",
    description: "Architecture diagrams from text, drawing, or AI.",
  },
  alternates: { canonical: "https://lumagram.luminary-dev.xyz" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          {children}
          <Toaster richColors position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
