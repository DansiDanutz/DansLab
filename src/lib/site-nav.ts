// The site's own pages, in menu order. The header menu, the footer and the sitemap all read
// this list, so a page added here shows up in all three.
export const SITE_PAGES = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Ecosystem", href: "/ecosystem" },
  { label: "Lab", href: "/lab" },
  { label: "SemeClaw", href: "/semeclaw" },
  { label: "OpenPoker", href: "/OpenPoker-roadmap" },
  { label: "Ghid OpenPlayers", href: "/GGPokerAdmin" },
  { label: "Story", href: "/story" },
  { label: "Tasks", href: "/tasks" },
  { label: "History", href: "/history" },
  { label: "Videos", href: "/videos" },
  { label: "Shipped", href: "/shipped" },
  { label: "Status", href: "/status" },
  { label: "Contact", href: "/contact" },
] as const;

// Behind a sign-in and marked noindex, so kept out of the sitemap.
const PRIVATE_PATHS: readonly string[] = ["/tasks"];

export const PUBLIC_PAGES = SITE_PAGES.filter((page) => !PRIVATE_PATHS.includes(page.href));
