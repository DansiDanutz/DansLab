import Link from "next/link";
import { AGENTS, PRODUCTS, YOUTUBE_CHANNEL_URL } from "@/lib/danslab-data";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/lib/contact";
import { productHref } from "@/lib/product-pages";
import { SITE_PAGES } from "@/lib/site-nav";

const COMMIT_SHA = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

export function Footer() {
  // Filled in by next.config.mjs while building. Pages are also rendered again later, so the
  // current date here would drift away from the deploy.
  const buildDate = process.env.BUILD_DATE;
  const year = buildDate?.slice(0, 4);
  return (
    <footer className="dl-footer">
      <div className="dl-wrap">
        <div className="dl-footer-inner">
          <div>
            <div className="dl-footer-mark">
              Dans<span style={{ color: "var(--dl-accent-hot)" }}>Lab</span>
            </div>
            <p className="dl-footer-line">
              Dan Semenescu and {AGENTS.length} AI agents, building {PRODUCTS.length} products and channels from Cluj-Napoca, Romania.
            </p>
            <Link className="dl-btn-ghost dl-footer-cta" href="/contact">Talk to Dan</Link>
          </div>
          <div>
            <h2>PRODUCTS</h2>
            <ul className="dl-footer-products">
              {PRODUCTS.map(({ id, name }) => {
                const href = productHref(id);
                return (
                  <li key={id}>
                    {href.startsWith("/") ? <Link href={href} prefetch={false}>{name}</Link> : (
                      <a href={href} target="_blank" rel="noreferrer noopener">{name}</a>
                    )}
                  </li>
                );
              })}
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
            <h2>REACH DAN</h2>
            <ul>
              <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
              <li><a href={WHATSAPP_URL} target="_blank" rel="noreferrer noopener">WhatsApp {WHATSAPP_DISPLAY}</a></li>
              <li><a href="https://x.com/dansemenescu" target="_blank" rel="noreferrer noopener">X / Twitter</a></li>
              <li><a href="https://github.com/DansiDanutz" target="_blank" rel="noreferrer noopener">GitHub</a></li>
              <li><a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noreferrer noopener">YouTube</a></li>
              <li><a href="https://dansemenescu.vercel.app" target="_blank" rel="noreferrer noopener">Dan&apos;s own site</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="dl-footer-bottom">
        <span>© {year ? `${year} ` : ""}DANSLAB</span>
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
