// The site's own pages, in menu order. The header menu and the footer both read
// this list so a page added here shows up in both places.
export const SITE_PAGES = [
  { label: "Home", href: "/" },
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
