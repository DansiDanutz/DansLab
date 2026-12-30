"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAIN_MENU, MORE_MENU, type SitePage } from "@/lib/site-nav";

// "menu" is the whole panel on narrow screens, "more" the short list on wide ones.
type Panel = "menu" | "more";

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState<Panel | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const close = () => setOpen(null);

  // Close the menu on the next page. Adjusting state while rendering, rather
  // than in an effect, avoids a second render with the menu still open.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(null);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      (open === "menu" ? toggleRef : moreRef).current?.focus();
    };
    const onPress = (e: PointerEvent) => {
      if (e.target instanceof Node && !navRef.current?.contains(e.target)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  const isActive = (page: SitePage) => pathname === page.href || pathname?.startsWith(`${page.href}/`);
  const pageLink = (page: SitePage) => (
    <Link
      key={page.href}
      href={page.href}
      className={`dl-nav-link ${isActive(page) ? "is-active" : ""}`}
      aria-current={isActive(page) ? "page" : undefined}
      onClick={close}
    >
      {page.label}
    </Link>
  );

  return (
    <nav ref={navRef} className="dl-nav" aria-label="Main">
      <div className="dl-nav-inner">
        <Link href="/" className="dl-logo" onClick={close}>
          <span className="dl-logo-mark" aria-hidden="true">D</span>
          <span>Dans<span className="dl-logo-lab">Lab</span></span>
        </Link>
        <div id="dl-nav-links" className={`dl-nav-links ${open === "menu" ? "is-open" : ""}`}>
          <Link className="dl-nav-link" href="/#dl-products" onClick={close}>Products</Link>
          {MAIN_MENU.map(pageLink)}
          <div className="dl-nav-more">
            <button
              ref={moreRef}
              type="button"
              className={`dl-nav-link dl-nav-more-toggle ${MORE_MENU.some(isActive) ? "is-active" : ""}`}
              aria-expanded={open === "more"}
              aria-controls="dl-nav-more"
              onClick={() => setOpen((panel) => (panel === "more" ? null : "more"))}
            >
              More
            </button>
            <div id="dl-nav-more" className={`dl-nav-more-list ${open === "more" ? "is-open" : ""}`}>
              {MORE_MENU.map(pageLink)}
            </div>
          </div>
        </div>
        <div className="dl-nav-actions">
          <Link className="dl-nav-cta" href="/contact" aria-current={pathname === "/contact" ? "page" : undefined} onClick={close}>
            Talk to Dan
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="dl-nav-toggle"
            aria-expanded={open === "menu"}
            aria-controls="dl-nav-links"
            aria-label={open === "menu" ? "Close menu" : "Open menu"}
            onClick={() => setOpen((panel) => (panel === "menu" ? null : "menu"))}
          >
            <span className={`dl-nav-burger ${open === "menu" ? "is-open" : ""}`} aria-hidden />
          </button>
        </div>
      </div>
    </nav>
  );
}
