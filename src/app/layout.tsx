import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";
import { Nav } from "@/components/danslab/Nav";
import { Footer } from "@/components/danslab/Footer";
import { SpaceBackground } from "@/components/danslab/SpaceBackground";
import { AGENTS, PRODUCTS, YOUTUBE_CHANNEL_URL } from "@/lib/danslab-data";

const productionSurfaceCount = PRODUCTS.length;
const flagshipProjectCount = PRODUCTS.filter((product) => product.id !== "youtube").length;

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "DansLab",
  url: "https://danslab.vercel.app",
  logo: "https://danslab.vercel.app/icon.svg",
  description:
    `A human-led autonomous AI lab: a fleet of ${AGENTS.length} AI agents behind ${productionSurfaceCount} live apps and channels.`,
  founder: { "@type": "Person", name: "Dan Semenescu", url: "https://github.com/DansiDanutz" },
  address: { "@type": "PostalAddress", addressLocality: "Cluj-Napoca", addressCountry: "RO" },
  sameAs: [
    "https://github.com/DansiDanutz",
    "https://x.com/dansemenescu",
    YOUTUBE_CHANNEL_URL,
    "https://www.youtube.com/@DansLab-WorldCup",
    "https://www.skool.com/aiforall-2183",
    "https://dansemenescu.vercel.app",
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://danslab.vercel.app"),
  title: {
    default: "DansLab - A human-led autonomous AI lab",
    template: "%s | DansLab",
  },
  description:
    `A fleet of ${AGENTS.length} AI agents with ${flagshipProjectCount} flagship projects and live YouTube channels.`,
  keywords: [
    "DansLab",
    "multi-agent AI",
    "autonomous AI lab",
    "RepoAudit",
    "Nervix",
    "NervixPay",
    "Fake Real",
    "Zmarty",
    "OpenClaw",
    "Dan Semenescu",
    "Cluj-Napoca AI",
  ],
  authors: [{ name: "Dan Semenescu", url: "https://github.com/DansiDanutz" }],
  openGraph: {
    title: "DansLab - A human-led autonomous AI lab",
    description:
      `${AGENTS.length} agents, ${flagshipProjectCount} flagship projects, and live YouTube channels.`,
    type: "website",
    url: "https://danslab.vercel.app",
    siteName: "DansLab",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "DansLab - A human-led autonomous AI lab",
    description:
      `${AGENTS.length} agents, ${flagshipProjectCount} flagship projects, and live YouTube channels. Built by Dan Semenescu.`,
    creator: "@dansemenescu",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/inter-e4af272ccee01ff0.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/newsreader-4b9bb515ce6d026f.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/newsreader-5611c55482296524.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/jetbrains-mono-558ca1a6aa3cb55e.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <SpaceBackground />
        <div className="dl-app">
          <div className="dl-grid-overlay" />
          <Nav />
          <main className="dl-wrap">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
