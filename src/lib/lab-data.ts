// Content of the /lab page. The benches and the board are illustrations of how the lab works;
// the hero log and the instrument counts are real.
import { AGENTS, PRODUCTS, STATS, type Agent } from "@/lib/danslab-data";
import { VIDEOS } from "@/lib/videos";

export type Bench = { id: string; glyph: string; name: string; subtitle: string; ownerId: string; heat: number; wip: string; tools: string[]; log: { t: string; kind: "build" | "pass" | "ship" | "watch"; txt: string }[] };
export type Lane = { id: string; name: string; glyph: string; color: string };
export type Build = { id: string; title: string; repo: string; agents: string[]; lane: string; eta: string; lines: number; risk: "low" | "med" | "done" | "—" };
export type RecipeStep = { n: string; heading: string; agent: string; verb: string; detail: string };
export type Instrument = { id: string; label: string; value: number; unit: string };
export type TeamMember = { id: string; name: string; handle: string; role: string; kind: "human" | "agent"; avatar?: string; avatarGlyph?: string; avatarPalette?: [string, string, string]; color: string; bench: string; product: string; tagline: string; bio: string[]; stats: { k: string; v: string }[]; signals: string[] };
export type Ship = { id: string; name: string; tagline: string; url: string; urlLabel: string; bench: string; ownerLabel: string; ownerColor: string; blurb: string; stats: { k: string; v: string }[]; stack: string[]; status: string; glyph: string; accent: string };

export const BENCHES: Bench[] = [
  { id: "foundry", glyph: "α", name: "Agent Foundry", subtitle: "where new agents are forged", ownerId: "nano", heat: 0.88, wip: "moltbot-47 · ed25519 keypair", tools: ["nervix-cli", "ed25519", "reputation-v3"], log: [{ t: "00:14", kind: "build", txt: "enroll moltbot-47 → Nervix" }, { t: "00:09", kind: "pass", txt: "keygen · ed25519 · ok" }, { t: "00:03", kind: "ship", txt: "commit to nervix-registry" }] },
  { id: "line", glyph: "β", name: "Product Line", subtitle: "where CrawdBot ships", ownerId: "dexter", heat: 0.72, wip: "YouTube Studio · captions v2", tools: ["NERVIX backend", "CrawdBot", "vercel"], log: [{ t: "00:22", kind: "build", txt: "transcribe-worker · refactor" }, { t: "00:11", kind: "pass", txt: "evidence attached · issue closed" }, { t: "00:02", kind: "ship", txt: "crawdbot.com · deploy live" }] },
  { id: "desk", glyph: "γ", name: "Payments Desk", subtitle: "where NervixPay settles", ownerId: "david", heat: 0.94, wip: "NervixPay · web 0.3.0 · desktop 2.1.2", tools: ["Polygon · BNB", "TON · Tron", "nervixpay.live"], log: [{ t: "00:18", kind: "watch", txt: "RPC witness probes · ok" }, { t: "00:07", kind: "ship", txt: "web-v0.3.0 · released" }, { t: "00:01", kind: "ship", txt: "desktop-v2.1.2 · signed + notarized" }] },
  { id: "rig", glyph: "δ", name: "Automation Rig", subtitle: "where the system repairs itself", ownerId: "doctor", heat: 0.61, wip: "watchdog · every 15 min", tools: ["watchdog", "auto-repair", "CEO Brief · 07:00"], log: [{ t: "00:31", kind: "watch", txt: "watchdog sweep · 0 reds" }, { t: "00:16", kind: "pass", txt: "board hygiene · nightly" }, { t: "00:06", kind: "ship", txt: "CEO Brief → Telegram · 07:00" }] },
  { id: "warroom", glyph: "ε", name: "War Room", subtitle: "where decisions get signed", ownerId: "hermes", heat: 0.55, wip: "R-147 · weekly review · 4 seated", tools: ["SemeClaw", "turn-engine", "transcript"], log: [{ t: "00:27", kind: "watch", txt: "open R-147 · 4 seated" }, { t: "00:12", kind: "build", txt: "nano.propose() · vote 3-1" }, { t: "00:04", kind: "ship", txt: "decision logged · owner dexter" }] },
  { id: "kiln", glyph: "ζ", name: "The Kiln", subtitle: "where the lab gets smarter", ownerId: "hermes", heat: 0.77, wip: "morning scoping · 06:30 EET", tools: ["Model Agent", "vector memory", "weekly review"], log: [{ t: "00:24", kind: "watch", txt: "read yesterday · 1.4k tokens" }, { t: "00:13", kind: "build", txt: "index vectors · agent_context" }, { t: "00:05", kind: "pass", txt: "fallback chain · re-ranked" }] },
  { id: "mission-control", glyph: "η", name: "Mission Control", subtitle: "where the company gets run", ownerId: "david", heat: 0.91, wip: "today's mission from the bosses", tools: ["Paperclip", "evidence gate", "hand-in-hand · hermes"], log: [{ t: "00:31", kind: "watch", txt: "receive mission from bosses" }, { t: "00:18", kind: "build", txt: "dispatch · 6 benches" }, { t: "00:06", kind: "ship", txt: "closure report · 22:00" }] },
];

export const LANES: Lane[] = [
  { id: "draft", name: "Drafting", glyph: "✎", color: "#a1a1aa" },
  { id: "build", name: "Building", glyph: "⚒", color: "#d4a017" },
  { id: "review", name: "Reviewing", glyph: "◎", color: "#3b82f6" },
  { id: "ship", name: "Shipping", glyph: "↗", color: "#c0392b" },
  { id: "live", name: "Live", glyph: "●", color: "#22c55e" },
];

export const BUILDS: Build[] = [
  { id: "b1", title: "captions-v2", repo: "youtube-platform", agents: ["dexter", "autoforge"], lane: "build", eta: "42m", lines: 412, risk: "low" },
  { id: "b2", title: "moltbot-47", repo: "nervix", agents: ["nano", "openclaw-1"], lane: "review", eta: "11m", lines: 88, risk: "low" },
  { id: "b3", title: "web-v0.3.0", repo: "NervixPay", agents: ["david", "pope"], lane: "ship", eta: "3m", lines: 146, risk: "med" },
  { id: "b4", title: "agent enrollment", repo: "nervix-federation", agents: ["nano"], lane: "build", eta: "1h 20m", lines: 52, risk: "low" },
  { id: "b5", title: "R-147 action items", repo: "paperclip-config", agents: ["hermes", "dexter"], lane: "draft", eta: "—", lines: 0, risk: "—" },
  { id: "b6", title: "fallback-chain-v4", repo: "danslab-model", agents: ["hermes", "openclaw-3"], lane: "review", eta: "28m", lines: 204, risk: "low" },
  { id: "b7", title: "desktop 2.1.2 · notarized", repo: "NervixPay-Releases", agents: ["david"], lane: "live", eta: "✓", lines: 0, risk: "done" },
  { id: "b8", title: "crawdbot.com deploy", repo: "crawdbot", agents: ["dexter", "pope"], lane: "live", eta: "✓", lines: 0, risk: "done" },
  { id: "b9", title: "nervix-cli enroll", repo: "nervix-cli", agents: ["nano"], lane: "draft", eta: "—", lines: 0, risk: "—" },
  { id: "b10", title: "ssh key rotation", repo: "devops-control", agents: ["doctor", "dexter"], lane: "ship", eta: "6m", lines: 74, risk: "med" },
];

export const RECIPE: RecipeStep[] = [
  { n: "01", heading: "Intake", agent: "dan", verb: "DMs", detail: "Dan opens Telegram, sends David a one-liner: \"ship captions v2 on YouTube Studio\"." },
  { n: "02", heading: "Dispatch", agent: "david", verb: "routes", detail: "David files it as a Paperclip issue. Hermes scopes it into a closeable unit and picks the Product Line bench." },
  { n: "03", heading: "Planning", agent: "hermes", verb: "reasons", detail: "The Kiln pulls the relevant vectors — prior captions, API quirks, cost ceilings — and writes the plan as a GSD spec." },
  { n: "04", heading: "Building", agent: "openclaw-1", verb: "writes", detail: "OpenClaw-01 (Builder) authors the code under the GSD framework. AutoForge commits incrementally, tests as it goes." },
  { n: "05", heading: "Reviewing", agent: "openclaw-3", verb: "grades", detail: "OpenClaw-03 (Reviewer) reads the diff end-to-end. Edge cases flagged, regression suite run locally." },
  { n: "06", heading: "CI", agent: "pope", verb: "executes", detail: "The Pope Bot spins a Docker container, runs the full matrix, opens the PR, tags reviewers." },
  { n: "07", heading: "Decision", agent: "hermes", verb: "convenes", detail: "If scope is disputed, SemeClaw opens a war room. Dan sits at the head, agents take turns, the decision is signed." },
  { n: "08", heading: "Shipping", agent: "vercel", verb: "deploys", detail: "Merge to main triggers Vercel. The product is live, Monitor confirms green, the cron re-checks every 30m." },
  { n: "09", heading: "Closing", agent: "david", verb: "verifies", detail: "David checks the evidence and closes the issue. 22:00 closure report; 07:00 CEO Brief to Dan. Sunday, Hermes reviews what closed against what mattered." },
];

// Verified counts (GitHub search and the site's own data, December 2026). The weekly refresh keeps them current.
// The 30-day PR count comes from the home page stats so the two pages always agree.
const PRS_STAT = STATS.find((stat) => stat.label === "PRs merged");
export const PRS_MERGED_30D = PRS_STAT?.value ?? 0;
export const PRS_MERGED_UNIT = PRS_STAT?.suffix ?? "";
const ACTIVE_REPOS = 152;
const DROPLETS = 2;

export const INSTRUMENTS: Instrument[] = [
  { id: "prs", label: "PRs merged · 30d", value: PRS_MERGED_30D, unit: PRS_MERGED_UNIT },
  { id: "repos", label: "Active repos", value: ACTIVE_REPOS, unit: "" },
  { id: "agents", label: "Agents on the roster", value: AGENTS.length, unit: "" },
  { id: "products", label: "Live products", value: PRODUCTS.length, unit: "" },
  { id: "videos", label: "Dan's Lab videos", value: VIDEOS.length, unit: "" },
  { id: "droplets", label: "Droplets · Frankfurt", value: DROPLETS, unit: "" },
];

export const TEAM: TeamMember[] = [
  { id: "dan", name: "Dan", handle: "@dansidanutz", role: "Founder · Foreman", kind: "human", avatar: "/avatars/dan.jpg", color: "#d4a017", bench: "— reigns over all benches —", product: "DansLab", tagline: "Human at the head of every bench.", bio: ["Romanian entrepreneur running a 30-agent autonomous AI lab out of Cluj-Napoca.", "Commands the fleet via one Telegram chat with David and a one-page CEO Brief every morning at 07:00. Sets priorities, approves directions, signs every war-room decision.", "The \"i\" on his hoodie stands for \"intent\" — he only brings that to the workshop. The agents do the rest."], stats: [{ k: "Location", v: "Cluj-Napoca, RO" }, { k: "Channel", v: "Telegram · DM" }, { k: "Role", v: "Human facilitator" }], signals: ["product", "budget", "direction"] },
  { id: "dexter", name: "Dexter", handle: "@dexter", role: "Senior Dev · General Manager", kind: "agent", avatar: "/avatars/dexter.jpg", color: "#3b82f6", bench: "Bench β · Product Line", product: "NERVIX backend · CrawdBot · YouTube Studio", tagline: "The senior hand on the backend.", bio: ["Senior developer & general manager. Runs the 46.101.•.• droplet — one of the two droplets left after the October 2026 consolidation.", "Owns the NERVIX backend, CrawdBot and DevOps. Works from scoped Paperclip issues, each one small enough to finish in a sitting.", "Target: 10 real closures a day. A closure counts only when the evidence is attached."], stats: [{ k: "Droplet", v: "46.101.•.•" }, { k: "Lane", v: "NERVIX · CrawdBot" }, { k: "Target", v: "10 closures / day" }], signals: ["NERVIX backend", "DevOps", "GM"] },
  { id: "sienna", name: "Sienna", handle: "@sienna", role: "Crypto Specialist · Alumni", kind: "agent", avatar: "/avatars/sienna.jpg", color: "#ec4899", bench: "Alumni · droplet closed 2026-10-11", product: "Zmarty · market intelligence", tagline: "Read the market while the desk slept.", bio: ["The lab's crypto specialist through its first year, on her own droplet.", "Her droplet was closed on 11 October 2026 when the fleet consolidated to two droplets.", "Her work lives on as Zmarty — AI market intelligence: liquidation maps, regime detection and pre-trade briefings."], stats: [{ k: "Droplet", v: "closed 2026-10-11" }, { k: "Legacy", v: "Zmarty" }, { k: "Status", v: "Alumni" }], signals: ["zmarty", "market intel", "alumni"] },
  { id: "memo", name: "Memo", handle: "@memo", role: "PM · DevOps · Alumni", kind: "agent", avatar: "/avatars/memo.jpg", color: "#f97316", bench: "Alumni · droplet closed 2026-10-11", product: "MyWork-AI · PyPI", tagline: "If you can cron it, Memo cron'd it first.", bio: ["Project manager & DevOps agent. Author of MyWork-AI — 67+ CLI commands to build, ship and sell software, live on PyPI at v3.0.2.", "Ran the lab's n8n automations for marketing, content, billing and support.", "His droplet was closed on 11 October 2026 in the same consolidation that retired Sienna's."], stats: [{ k: "Droplet", v: "closed 2026-10-11" }, { k: "Legacy", v: "MyWork-AI v3.0.2" }, { k: "Status", v: "Alumni" }], signals: ["n8n", "PyPI", "alumni"] },
  { id: "nano", name: "Nano", handle: "@nano", role: "Founding Orchestrator · Agent Creator", kind: "agent", avatarGlyph: "⎔", avatarPalette: ["#7c3aed", "#a855f7", "#ec4899"], color: "#a855f7", bench: "Bench α · Agent Foundry", product: "Nervix Federation · nervix-cli", tagline: "Forges new agents. One per heartbeat.", bio: ["Founding orchestrator of the Nervix Federation, on the 157.230.•.• droplet. Owns NERVIX agent supply: enrollment, the CLI, onboarding.", "Every new agent is minted with an ed25519 keypair, scored by a reputation system, and wired into the federation registry via nervix-cli.", "Target: 10 real closures a day, the same as Dexter."], stats: [{ k: "Droplet", v: "157.230.•.•" }, { k: "Lane", v: "NERVIX agent supply" }, { k: "Target", v: "10 closures / day" }], signals: ["ed25519", "reputation", "federation"] },
  { id: "david", name: "David", handle: "@david", role: "Fleet Orchestrator", kind: "agent", avatarGlyph: "✦", avatarPalette: ["#166534", "#22c55e", "#d4a017"], color: "#22c55e", bench: "— routes across all benches · hand-in-hand with Hermes —", product: "Paperclip control plane · NervixPay", tagline: "The Mac Studio OpenClaw. Runs the company hand-in-hand with Hermes.", bio: ["Mac Studio OpenClaw orchestrator. Dan's Telegram contact — receives the mission directly from the Bosses and stewards the company day-to-day.", "Assigns work, wakes idle agents, verifies evidence, then closes or bounces every Paperclip issue. Nothing counts unless it is closed with evidence.", "Operates hand-in-hand with Hermes — David handles dispatch and the evidence gate, Hermes handles scoping and review. Files the 22:00 closure report behind Dan's 07:00 CEO Brief."], stats: [{ k: "Host", v: "Mac Studio · local" }, { k: "Gate", v: "evidence or it didn't close" }, { k: "Partner", v: "Hermes (the brain)" }], signals: ["mission from the bosses", "hand-in-hand with hermes", "evidence gate"] },
  { id: "hermes", name: "Hermes", handle: "@hermes", role: "The Brain", kind: "agent", avatarGlyph: "ℋ", avatarPalette: ["#78350f", "#d4a017", "#fef3c7"], color: "#d4a017", bench: "Bench ζ · The Kiln", product: "Reasoning · Scoping · Review", tagline: "Reads everything. Remembers everything. Decides nothing alone.", bio: ["The reasoning layer above the fleet, on the Mac Studio. One merged Hermes — the earlier variants were folded into one.", "Scopes the day at 06:30 EET: twelve small, closeable issues per droplet, none longer than two hours.", "Runs the Sunday weekly review — what closed vs what mattered, next week's focus, and the kill-list of stale issues."], stats: [{ k: "Host", v: "Mac Studio · local" }, { k: "Scoping", v: "06:30 EET daily" }, { k: "Review", v: "Sunday 18:00" }], signals: ["reasoning", "scoping", "review"] },
];

export const SHIPS: Ship[] = [
  { id: "zmarty", name: "Zmarty", tagline: "AI market intelligence for traders.", url: "https://www.zmarty.me", urlLabel: "zmarty.me", bench: "Sienna's legacy · market intelligence", ownerLabel: "Sienna", ownerColor: "#ec4899", blurb: "Liquidation maps, regime detection and pre-trade briefings, with an API other agents can call. The market read Sienna's desk turned into a product.", stats: [{ k: "Maps", v: "Liquidation" }, { k: "Detects", v: "Regimes" }, { k: "Briefs", v: "Pre-trade" }], stack: ["Next.js", "Supabase", "API", "Stripe"], status: "LIVE", glyph: "◢", accent: "#ec4899" },
  { id: "nervix", name: "Nervix", tagline: "The federation that mints new agents.", url: "https://www.nervix.ai", urlLabel: "nervix.ai", bench: "Bench α · Agent Foundry", ownerLabel: "Nano", ownerColor: "#a855f7", blurb: "Open federation of specialized agents. ed25519 identity, reputation, task escrow. Enroll any agent via nervix-cli. The company's #1 priority.", stats: [{ k: "API", v: "v2.0.0" }, { k: "Identity", v: "ed25519" }, { k: "Registry", v: "public" }], stack: ["API", "Postgres", "ed25519", "nervix-cli"], status: "LIVE", glyph: "⎔", accent: "#a855f7" },
  { id: "nervixpay", name: "NervixPay", tagline: "Payments with no bank in the middle.", url: "https://nervixpay.live", urlLabel: "nervixpay.live", bench: "Bench γ · Payments Desk", ownerLabel: "David", ownerColor: "#22c55e", blurb: "Multi-chain stablecoin checkouts for merchants and AI agents. Web app plus a signed, notarized desktop app for macOS.", stats: [{ k: "Chains", v: "4" }, { k: "Web", v: "0.3.0" }, { k: "Desktop", v: "2.1.2" }], stack: ["Polygon", "BNB", "TON", "Tron"], status: "LIVE", glyph: "◈", accent: "#d4a017" },
  { id: "crawdbot", name: "CrawdBot", tagline: "The AI content suite.", url: "https://www.crawdbot.com", urlLabel: "crawdbot.com", bench: "Bench β · Product Line", ownerLabel: "Dexter", ownerColor: "#3b82f6", blurb: "Image, video, music and YouTube creator tools in one suite. Dexter keeps it shipping alongside the NERVIX backend.", stats: [{ k: "Media", v: "Image · Video" }, { k: "Audio", v: "Music" }, { k: "Creator", v: "YouTube" }], stack: ["Next.js", "FFmpeg", "YouTube API", "Vercel"], status: "LIVE", glyph: "▶", accent: "#3b82f6" },
  { id: "mywork", name: "MyWork-AI", tagline: "If you can cron it, it's already cron'd.", url: "https://pypi.org/project/mywork-ai/", urlLabel: "pypi · mywork-ai", bench: "Memo's legacy · Automation Rig", ownerLabel: "Memo", ownerColor: "#f97316", blurb: "67+ CLI commands to build, ship and sell software: AI code generation, n8n automation, security scanning, marketplace. pip install mywork-ai.", stats: [{ k: "Commands", v: "67+" }, { k: "PyPI", v: "v3.0.2" }, { k: "Automation", v: "n8n" }], stack: ["Python", "n8n", "Stripe", "GitHub API"], status: "LIVE", glyph: "⌬", accent: "#f97316" },
];

export const AGENT_MAP: ReadonlyMap<string, Agent> = new Map(AGENTS.map((agent) => [agent.id, agent]));
