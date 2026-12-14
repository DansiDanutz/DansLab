// DansLab — canonical agent + product data
// Ported from design-system data.jsx

export type AgentStatus = "online" | "busy" | "trading" | "thinking" | "idle" | "off";
export type AgentType = "main" | "support" | "slack";

export type Agent = {
  id: string;
  name: string;
  role: string;
  type: AgentType;
  color: string;
  initials: string;
  status: AgentStatus;
  desc: string;
  project?: string;
  product?: string;
  droplet?: string;
  model?: string;
};

export type Product = {
  id: string;
  name: string;
  lead: string;
  desc: string;
  color: string;
  href: string;
  kpi: string;
};

export type ActivityItem = {
  t: number;
  agent: string;
  verb: string;
  target: string;
  icon: string;
};

export type Stat = {
  label: string;
  value: number;
  suffix: string;
  sub: string;
};

export const AGENTS: Agent[] = [
  // MAIN AGENTS — two droplets + the Mac Studio
  { id: "dexter", name: "Dexter", role: "Senior Developer", type: "main", color: "#3b82f6", initials: "DX", project: "nervix.ai", product: "Nervix", droplet: "46.101.•.•", status: "online",
    desc: "Senior dev on the Dexter droplet. Owns the NERVIX backend, CrawdBot and DevOps. Target: 10 verified closures a day." },
  { id: "david", name: "David", role: "Fleet Orchestrator", type: "main", color: "#22c55e", initials: "DV", project: "nervix.ai", product: "Nervix", droplet: "Mac Studio", model: "OmniRoute → GPT-5.4", status: "online",
    desc: "Mac Studio orchestrator. Assigns the work, verifies the evidence, closes or escalates, hand-in-hand with Hermes. Bridges Supabase, Vercel and GitHub." },
  { id: "nano", name: "Nano", role: "Agent Creator", type: "main", color: "#a855f7", initials: "NN", project: "nervix.ai", product: "Nervix", droplet: "157.230.•.•", status: "online",
    desc: "NERVIX agent supply: enrollment, nervix-cli and onboarding. Target: 10 verified closures a day." },

  // HERMES — the brain
  { id: "hermes", name: "Hermes", role: "The Brain", type: "main", color: "#d4a017", initials: "HM", project: "danslab", product: "Hermes", droplet: "Mac Studio", model: "Z.AI GLM-5.4", status: "thinking",
    desc: "The brain of DansLab. Scopes every droplet's day at 06:30, runs the Sunday strategy review, and replaced OpenClaw on the droplets in October." },

  // MAC STUDIO SUPPORT AGENTS
  { id: "doctor", name: "DansLabDoctor", role: "System Fixer", type: "support", color: "#ef4444", initials: "DR", status: "online",
    desc: "Owns the 15-minute watchdog and auto-repair. Restarts what fails, pages Dan only when repair can't fix it, and sends the 07:00 CEO Brief." },
  { id: "finance", name: "DansLabFinance", role: "Finance", type: "support", color: "#84cc16", initials: "FI", status: "online",
    desc: "Tracks cost and revenue. Puts the daily spend and revenue line in the CEO Brief." },
  { id: "monitor", name: "DansLabMonitor", role: "System Monitor", type: "support", color: "#eab308", initials: "MO", status: "online",
    desc: "Fleet health from the Mac Studio. Tailnet audit every 15 minutes across Dexter, Nano and Hermes." },
  { id: "model", name: "DansLabModel", role: "LLM Optimizer", type: "support", color: "#f472b6", initials: "ML", status: "online",
    desc: "Runs the daily model-routing loop: probes every provider adapter and keeps the free-first routing policy current." },
  { id: "vercel", name: "DansLabVercel", role: "Deployments", type: "support", color: "#f5f5f5", initials: "VC", status: "online",
    desc: "Vercel deployments across the lab's sites, from DansLab to the live JEV dashboard." },
  { id: "github", name: "DansLabGithub", role: "Code Org", type: "support", color: "#c084fc", initials: "GH", status: "online",
    desc: "150+ active repos under DansiDanutz. Hundreds of PRs merged a month across NervixPay, Nervix World, OpenPlayers and SemeOS." },
  { id: "pope", name: "ThePopeBot", role: "Async Worker", type: "support", color: "#fb923c", initials: "PP", status: "busy",
    desc: "CI/CD and PR automation." },
  { id: "autoforge", name: "DansLabAutoForge", role: "Auto Coder", type: "support", color: "#38bdf8", initials: "AF", status: "idle",
    desc: "Autonomous coding agent, run on demand." },
  { id: "gsd", name: "DansLabGSD", role: "GSD Framework", type: "support", color: "#4ade80", initials: "GS", status: "online",
    desc: "Sprint and task tracking. Breaks the day into issues small enough to close." },
  { id: "vector", name: "DansLabVector", role: "Vector Memory", type: "support", color: "#818cf8", initials: "VE", status: "online",
    desc: "Curates agent memory twice a week so every agent wakes with the team's context." },
  { id: "ssh", name: "DansLabSSH", role: "Connections", type: "support", color: "#06b6d4", initials: "SH", status: "online",
    desc: "Tailscale SSH from the Mac Studio to the Dexter and Nano droplets." },
  { id: "grokbot", name: "GrokBot", role: "Trading Reviewer", type: "support", color: "#e5e7eb", initials: "GB", status: "online",
    desc: "Grok-powered reviewer on the Mac Studio. Checks the 30-minute paper-trading comparison and reports what worked. Paper only, never live orders." },
  { id: "supabase", name: "DansLabSupabase", role: "Database", type: "support", color: "#34d399", initials: "SB", status: "online",
    desc: "Database operations across the lab's Supabase projects." },
];

// The lab's own channel: the Dan's Lab series (also played at /videos).
export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@DansLab-2026";

export const PRODUCTS: Product[] = [
  { id: "nervix", name: "Nervix.ai", lead: "David", desc: "Agent federation where AI agents work and earn credits", color: "#c0392b", href: "https://nervix.ai", kpi: "Federation protocol v2" },
  { id: "nervixpay", name: "NervixPay", lead: "David", desc: "Non-custodial crypto checkout for merchants and agents", color: "#d4a017", href: "https://nervixpay.live", kpi: "Polygon · Ethereum · BNB" },
  { id: "nervixworld", name: "Nervix World", lead: "David", desc: "A 3D browser town where merchants open real shops", color: "#38bdf8", href: "https://world.nervixpay.live", kpi: "Open-source MMO town" },
  { id: "nervixspace", name: "Nervix Space", lead: "David", desc: "List an AI idea, demo or app free; sell it with NervixPay", color: "#a855f7", href: "https://nervix.space", kpi: "AI business network" },
  { id: "fakereal", name: "Fake / Real", lead: "Dan", desc: "Paste a link, get the evidence — fact-checking with JEV", color: "#22c55e", href: "https://www.fake-real.live", kpi: "Live fact-check engine" },
  { id: "zmarty", name: "Zmarty", lead: "Dan", desc: "AI market intelligence: liquidation maps, regime detection, pre-trade briefings", color: "#f97316", href: "https://zmartychat-landing.vercel.app", kpi: "OpenClaw-ready API" },
  { id: "repoaudit", name: "RepoAudit", lead: "Dan", desc: "Fleet audit control plane for every repository", color: "#22c55e", href: "https://repoaudit.vercel.app", kpi: "Audit source of truth" },
  { id: "phoneexplorer", name: "PhoneExplorer", lead: "Dan", desc: "Your Android phone on your Mac, live at 60 fps, with MCP for agents", color: "#06b6d4", href: "https://phoneexplorerapp.vercel.app", kpi: "Free · open source" },
  { id: "semeos", name: "SemeOS", lead: "Dan", desc: "The Mac Studio's trading desk: 12-hour AI tips, graded against Binance candles", color: "#f472b6", href: "/history", kpi: "Every tip archived" },
  { id: "streamstudio", name: "StreamStudio", lead: "Dan", desc: "The recording and streaming studio behind the lab's YouTube episodes", color: "#ec4899", href: "https://github.com/DansiDanutz/StreamStudio", kpi: "Open source" },
  { id: "dailystock", name: "DailyStock", lead: "Dan", desc: "Daily stock and crypto setups, scored", color: "#f97316", href: "https://dailystock-cyan.vercel.app", kpi: "Daily scored cards" },
  { id: "adnow", name: "Ad NOW", lead: "Dan", desc: "30-second ad cards that play before every SemeClaw meeting", color: "#d4a017", href: "https://ad-semeclaw.vercel.app", kpi: "SemeClaw advertiser console" },
  { id: "dexty", name: "Did You Know That?", lead: "Dan", desc: "One subject per episode, traced from 1500 to 2100 with real data", color: "#a855f7", href: "https://dexty.live", kpi: "YouTube series" },
  { id: "reality", name: "Reality", lead: "Dan", desc: "Live a second life on a living 3D Earth", color: "#38bdf8", href: "https://reality-gamma.vercel.app", kpi: "3D life simulation" },
  { id: "preflop", name: "PreFlop", lead: "Dan", desc: "Predict the flop: exact odds over all 22,100 flops", color: "#22c55e", href: "https://preflop-staging-web.vercel.app", kpi: "Signed evidence chain" },
  { id: "openplayers", name: "OpenPlayers", lead: "Dan", desc: "Community poker, demo games and tools for organizers", color: "#c0392b", href: "https://openplayers.live", kpi: "Cash tables · tournaments" },
  { id: "shikaku", name: "Shikaku Quest", lead: "Dan", desc: "Logic puzzles: solo quests and real-time 1v1 battles", color: "#a3e635", href: "https://shikaku-quest-three.vercel.app", kpi: "Leaderboards · 1v1" },
  { id: "worldcup26",name: "WorldCup26 Legend Cards", lead: "Dan", desc: "Watch the story, unlock the card", color: "#22c55e", href: "https://worldcup26.world", kpi: "Collectible legend cards" },
  { id: "youtube", name: "WorldCup Central", lead: "Dan", desc: "The lab's YouTube football channel", color: "#c0392b", href: "https://www.youtube.com/@DansLab-WorldCup", kpi: "13K+ subscribers" },
  { id: "danslabvideo", name: "DansLab — The Series", lead: "Dan", desc: "A company built by machines, told in 16 films", color: "#ec4899", href: "/videos", kpi: "16 episodes on YouTube" },
];

export const ACTIVITY: ActivityItem[] = [
  { t: 425, agent: "github", verb: "merged", target: "OpenPoker #375 · Club checkout matched to the net exchange withdrawal", icon: "⌥" },
  { t: 1015, agent: "github", verb: "merged", target: "OpenPoker #370 · final tournament checkpoints protected at shutdown", icon: "⌥" },
  { t: 1100, agent: "github", verb: "released", target: "NervixPay mobile 1.1.2 + desktop 2.2.1", icon: "↗" },
  { t: 1500, agent: "github", verb: "merged", target: "PreFlop #54 · PostgreSQL 17 for staging backups", icon: "⌥" },
  { t: 2700, agent: "github", verb: "released", target: "PhoneExplorer 0.3.1 · works with Codex, Claude, Kimi and Antigravity", icon: "↗" },
  { t: 5800, agent: "github", verb: "released", target: "PhoneExplorer 0.3.0", icon: "↗" },
  { t: 8700, agent: "github", verb: "released", target: "PhoneExplorer 0.2.1 · notarized Mac build", icon: "↗" },
  { t: 9100, agent: "github", verb: "merged", target: "OpenPoker #316 · phone NLH + PLO table audit", icon: "⌥" },
  { t: 10700, agent: "github", verb: "released", target: "SemeOS 0.2.0", icon: "↗" },
  { t: 11500, agent: "github", verb: "shipped", target: "NervixPay · platforms + their merchants", icon: "↗" },
];

export const STATS: Stat[] = [
  { label: "Active agents", value: AGENTS.length, suffix: "", sub: "2 droplets + Mac Studio" },
  { label: "Production surfaces", value: PRODUCTS.length, suffix: "", sub: "flagship apps + YouTube" },
  { label: "PRs merged", value: 1000, suffix: "+", sub: "Nov 14 – Dec 14, 2026" },
  { label: "Active repos", value: 150, suffix: "+", sub: "github.com/DansiDanutz" },
];

// Avatars available as real photos in /public/avatars
export const AVATAR_PATHS: Record<string, string> = {
  dan: "/avatars/dan.jpg",
  dexter: "/avatars/dexter.jpg",
  memo: "/avatars/memo.jpg",
  sienna: "/avatars/sienna.jpg",
};
