import Link from "next/link";
import { AGENTS, PRODUCTS, YOUTUBE_CHANNEL_URL } from "@/lib/danslab-data";
import { SITE_PAGES } from "@/lib/site-nav";

const COMMIT_SHA = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

export function Footer() {
  // Filled in by next.config.mjs while building. Pages are also rendered again later, so the
  // current date here would drift away from the deploy.
  const buildDate = process.env.BUILD_DATE;
  return (
    <footer className="dl-footer">
      <div className="dl-wrap">
        <div className="dl-footer-inner">
          <div>
            <div className="dl-footer-mark">
              Dans<span style={{ color: "var(--dl-accent-hot)" }}>Lab</span>
            </div>
            <p className="dl-footer-line">
              A human-led autonomous AI lab. Dan orchestrates {AGENTS.length} agents across {PRODUCTS.length} flagship surfaces.
              Built in Cluj-Napoca | Frankfurt | US-East.
            </p>
          </div>
          <div>
            <h2>PRODUCTS</h2>
            <ul>
              {PRODUCTS.map((product) => (
                <li key={product.id}>
                  <a href={product.href} target="_blank" rel="noreferrer noopener">
                    {product.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>LAB</h2>
            <ul>
              {SITE_PAGES.filter((page) => page.href !== "/").map((page) => (
                <li key={page.href}><Link href={page.href}>{page.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>SIGNAL</h2>
            <ul>
              <li><a href="https://dansemenescu.vercel.app" target="_blank" rel="noreferrer noopener">Dan Semenescu - Founder</a></li>
              <li><a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noreferrer noopener">YouTube</a></li>
              <li><a href="https://github.com/DansiDanutz" target="_blank" rel="noreferrer noopener">GitHub</a></li>
              <li><a href="https://x.com/dansemenescu" target="_blank" rel="noreferrer noopener">X / Twitter</a></li>
              <li><a href="mailto:semebitcoin@gmail.com">semebitcoin@gmail.com</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="dl-footer-bottom">
        <span>(c) 2026 DANSLAB | POWERED BY HERMES</span>
        <span>
          2 DROPLETS + MAC STUDIO{buildDate && ` | LAST DEPLOY ${buildDate}`}
          {COMMIT_SHA && (
            <>
              {" | "}
              <a
                href={`https://github.com/DansiDanutz/DansLab/commit/${COMMIT_SHA}`}
                target="_blank"
                rel="noreferrer noopener"
                style={{ color: "inherit" }}
              >
                {COMMIT_SHA}
              </a>
            </>
          )}
        </span>
      </div>
    </footer>
  );
}
