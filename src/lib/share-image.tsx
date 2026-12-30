// Draws a link preview image. Server only.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { AGENTS, PRODUCTS } from "./danslab-data";
import { PAGE_ART, artDataUri, productArt } from "./share-art";
import type { ShareCard } from "./share-cards";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

// next/og reads one file per family, so the Romanian letters are families of their own.
const FONT_FILES = [
  { name: "Newsreader", file: "newsreader-latin-500-normal.woff", style: "normal" },
  { name: "Newsreader", file: "newsreader-latin-500-italic.woff", style: "italic" },
  { name: "Newsreader Ext", file: "newsreader-latin-ext-500-normal.woff", style: "normal" },
  { name: "Newsreader Ext", file: "newsreader-latin-ext-500-italic.woff", style: "italic" },
  { name: "Inter", file: "inter-latin-500-normal.woff", style: "normal" },
  { name: "Inter Ext", file: "inter-latin-ext-500-normal.woff", style: "normal" },
  { name: "JetBrains Mono", file: "jetbrains-mono-latin-500-normal.woff", style: "normal" },
] as const;

const SERIF = "Newsreader, Newsreader Ext";
const SANS = "Inter, Inter Ext";
const MONO = "JetBrains Mono, Inter Ext";

async function loadFonts() {
  return Promise.all(
    FONT_FILES.map(async ({ name, file, style }) => ({
      name,
      style,
      weight: 500 as const,
      data: await readFile(join(process.cwd(), "src/assets/share-fonts", file)),
    })),
  );
}

function drawing(card: ShareCard): string {
  if (card.art === "product") return productArt(card.productId ?? card.slug, card.accent);
  const colors = (card.art === "fleet" ? AGENTS : PRODUCTS).map((entry) => entry.color);
  return PAGE_ART[card.art](card.accent, colors);
}

function titleSize({ title, accentTitle }: ShareCard): number {
  const longest = Math.max(title.length, accentTitle.length);
  if (!accentTitle && longest <= 13) return longest <= 12 ? 104 : 94;
  if (longest > 40) return 54;
  return longest <= 18 ? 80 : 66;
}

export async function renderShareImage(card: ShareCard): Promise<ImageResponse> {
  const { kicker, title, accentTitle, line, accent } = card;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", color: "#fafafa", fontFamily: SANS,
          backgroundColor: "#000000",
          backgroundImage: `radial-gradient(circle at 78% 48%, ${accent}38, transparent 52%)`,
          padding: "56px 48px 52px 64px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 660 }}>
          <div style={{ display: "flex", fontFamily: MONO, fontSize: 24, color: accent }}>{kicker}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", flexDirection: "column", fontFamily: SERIF, fontSize: titleSize(card), lineHeight: 1.06, letterSpacing: "-0.02em" }}>
              <span>{title}</span>
              {accentTitle ? <span style={{ color: accent, fontStyle: "italic" }}>{accentTitle}</span> : null}
            </div>
            {line ? <div style={{ display: "flex", marginTop: 26, fontSize: 29, lineHeight: 1.4, color: "#c4c4cc", maxWidth: 600 }}>{line}</div> : null}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 30 }}>
            <span>Dans</span>
            <span style={{ color: "#e74c3c" }}>Lab</span>
            <span style={{ marginLeft: 18, fontFamily: MONO, fontSize: 20, color: "#a1a1aa" }}>danslab.vercel.app</span>
          </div>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "flex-end" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a PNG, never sent to a browser */}
          <img src={artDataUri(drawing(card))} width={420} height={420} alt="" />
        </div>
      </div>
    ),
    {
      ...SHARE_IMAGE_SIZE,
      fonts: await loadFonts(),
      // The address stays the same when a card changes, so do not let it be kept for a year.
      headers: { "Cache-Control": "public, max-age=86400" },
    },
  );
}
