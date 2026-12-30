// The site's own pages, in menu order. The header menu, the footer and the sitemap all read
// this list, so a page added here shows up in all three.
export type SitePage = Readonly<{
  label: string;
  href: string;
  // "main" pages sit in the header itself; the others open from its More menu.
  menu?: "main" | "more";
}>;

export const SITE_PAGES: readonly SitePage[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products", menu: "main" },
  { label: "Ecosystem", href: "/ecosystem" },
  { label: "Lab", href: "/lab", menu: "main" },
  { label: "SemeClaw", href: "/semeclaw" },
  { label: "OpenPoker", href: "/OpenPoker-roadmap" },
  { label: "Ghid OpenPlayers", href: "/GGPokerAdmin" },
  { label: "Story", href: "/story", menu: "main" },
  { label: "Tasks", href: "/tasks" },
  { label: "History", href: "/history" },
  { label: "Videos", href: "/videos", menu: "main" },
  { label: "AI costs", href: "/ai-agent-costs" },
  { label: "Agents kept", href: "/ai-agents-worth-keeping" },
  { label: "Shipped", href: "/shipped", menu: "main" },
  { label: "Status", href: "/status" },
  { label: "Contact", href: "/contact" },
];

// Behind a sign-in and marked noindex, so kept out of the sitemap.
const PRIVATE_PATHS: readonly string[] = ["/tasks"];

export const PUBLIC_PAGES = SITE_PAGES.filter((page) => !PRIVATE_PATHS.includes(page.href));

export const MAIN_MENU = SITE_PAGES.filter((page) => page.menu === "main");
// Home is the logo and Contact is the button next to the menu.
export const MORE_MENU = SITE_PAGES.filter((page) => page.menu !== "main" && page.href !== "/" && page.href !== "/contact");
