import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";
import { Nav } from "@/components/danslab/Nav";
import { Footer } from "@/components/danslab/Footer";
import { SkipLink } from "@/components/danslab/SkipLink";
import { SpaceBackground } from "@/components/danslab/SpaceBackground";
import { JsonLd } from "@/components/danslab/JsonLd";
import { AGENTS, PRODUCTS } from "@/lib/danslab-data";
import { SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import { siteJsonLd } from "@/lib/structured-data";

const DESCRIPTION =
  `Dan Semenescu's AI lab in Cluj-Napoca: ${AGENTS.length} AI agents and one human behind ${PRODUCTS.length} live products and channels, from crypto checkout to community poker.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  authors: [{ name: "Dan Semenescu", url: "https://github.com/DansiDanutz" }],
  openGraph: {
    title: SITE_TITLE,
    description: DESCRIPTION,
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: DESCRIPTION,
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
        <JsonLd data={siteJsonLd()} />
        <SpaceBackground />
        <div className="dl-app">
          <div className="dl-grid-overlay" />
          <SkipLink />
          <Nav />
          <main id="main" tabIndex={-1} className="dl-wrap">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
