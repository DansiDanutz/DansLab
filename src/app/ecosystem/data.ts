import { AGENTS, type Agent } from "../../lib/danslab-data";

// Ecosystem map data: agents, channels, connections, scenarios and tier layout.

export type EcoAgent = Omit<Agent, "type"> & { type: Agent["type"] | "channel" | "infra" };
export type ConnType = "data" | "ssh" | "deploy" | "monitor" | "comms";
export type Connection = { id: string; from: string; to: string; type: ConnType; label?: string };
export type Tier = { id: string; label: string; caption: string; nodes: string[] };
export type ScenarioStep = { agents: string[]; conns: string[]; line: string };
export type Scenario = { id: string; name: string; glyph: string; desc: string; steps: ScenarioStep[] };

export const CONN_TYPES: Record<ConnType, { color: string; label: string; dash: string }> = {
  data:    { color: "#3b82f6", label: "Data",    dash: "none" },
  ssh:     { color: "#22c55e", label: "SSH",     dash: "4 3"  },
  deploy:  { color: "#f97316", label: "Deploy",  dash: "none" },
  monitor: { color: "#eab308", label: "Monitor", dash: "2 2"  },
  comms:   { color: "#a855f7", label: "Comms",   dash: "none" },
};

export const EXTRA_AGENTS: EcoAgent[] = [
  { id: "dan",         name: "Dan",        role: "Human Boss",    type: "main",    color: "#f8fafc", initials: "DN", status: "online", desc: "Founder. Reads the 07:00 CEO Brief, talks to David, sets the priorities and approves every paid or risky move." },
  { id: "mac-studio",  name: "Mac Studio", role: "Central Hub",   type: "infra",   color: "#a1a1aa", initials: "MS", status: "online", desc: "Dan's Mac Studio in Cluj: runs David, Hermes, Codex and Claude Code, and watches the two Frankfurt droplets over the tailnet." },
  { id: "telegram",    name: "Telegram",   role: "Primary Comms", type: "channel", color: "#0ea5e9", initials: "TG", status: "online", desc: "Primary human-agent channel: the 07:00 CEO Brief, the 22:00 closure report and Dan's direct line to David." },
];

export const ALL_AGENTS: EcoAgent[] = [...(AGENTS as EcoAgent[]), ...EXTRA_AGENTS];
export const AGENT_MAP = new Map(ALL_AGENTS.map((a) => [a.id, a]));

export const CONNECTIONS: Connection[] = [
  { id: "dan-telegram", from: "dan", to: "telegram", type: "comms", label: "CEO Brief" },
  { id: "dan-david", from: "dan", to: "david", type: "comms", label: "Direct line" },
  { id: "dan-mac-studio", from: "dan", to: "mac-studio", type: "data", label: "Local Access" },
  { id: "ms-david", from: "mac-studio", to: "david", type: "data", label: "Runs Locally" },
  { id: "ms-hermes", from: "mac-studio", to: "hermes", type: "data", label: "Runs Locally" },
  { id: "hermes-david", from: "hermes", to: "david", type: "data", label: "Hand-in-hand · mission flow" },
  { id: "hermes-dexter", from: "hermes", to: "dexter", type: "data", label: "06:30 scoping" },
  { id: "hermes-nano", from: "hermes", to: "nano", type: "data", label: "06:30 scoping" },
  { id: "hermes-vector", from: "hermes", to: "vector", type: "data", label: "Memory" },
  { id: "hermes-telegram", from: "hermes", to: "telegram", type: "comms" },
  { id: "david-dexter", from: "david", to: "dexter", type: "data", label: "Assign + verify" },
  { id: "david-nano", from: "david", to: "nano", type: "data", label: "Assign + verify" },
  { id: "david-telegram", from: "david", to: "telegram", type: "comms", label: "22:00 report" },
  { id: "david-github", from: "david", to: "github", type: "data", label: "Evidence gate" },
  { id: "david-monitor", from: "david", to: "monitor", type: "monitor", label: "Fleet Health" },
  { id: "david-autoforge", from: "david", to: "autoforge", type: "data", label: "On demand" },
  { id: "dexter-github", from: "dexter", to: "github", type: "data", label: "PRs" },
  { id: "dexter-vercel", from: "dexter", to: "vercel", type: "deploy" },
  { id: "dexter-supabase", from: "dexter", to: "supabase", type: "data" },
  { id: "dexter-nano", from: "dexter", to: "nano", type: "data", label: "Nervix Bridge" },
  { id: "nano-supabase", from: "nano", to: "supabase", type: "data", label: "Nervix DB" },
  { id: "nano-github", from: "nano", to: "github", type: "data", label: "nervix-cli" },
  { id: "tailnet-dexter", from: "ssh", to: "dexter", type: "ssh", label: "Tailscale" },
  { id: "tailnet-nano", from: "ssh", to: "nano", type: "ssh", label: "Tailscale" },
  { id: "monitor-dexter", from: "monitor", to: "dexter", type: "monitor", label: "15-min audit" },
  { id: "monitor-nano", from: "monitor", to: "nano", type: "monitor", label: "15-min audit" },
  { id: "monitor-vercel", from: "monitor", to: "vercel", type: "monitor" },
  { id: "doctor-monitor", from: "doctor", to: "monitor", type: "monitor" },
  { id: "doctor-david", from: "doctor", to: "david", type: "data", label: "Escalate" },
  { id: "doctor-telegram", from: "doctor", to: "telegram", type: "comms", label: "07:00 Brief" },
  { id: "finance-doctor", from: "finance", to: "doctor", type: "data", label: "Spend + revenue" },
  { id: "finance-supabase", from: "finance", to: "supabase", type: "data" },
  { id: "gsd-david", from: "gsd", to: "david", type: "data", label: "Issues" },
  { id: "gsd-autoforge", from: "gsd", to: "autoforge", type: "data" },
  { id: "autoforge-github", from: "autoforge", to: "github", type: "data" },
  { id: "autoforge-model", from: "autoforge", to: "model", type: "data" },
  { id: "model-david", from: "model", to: "david", type: "data", label: "Routing policy" },
  { id: "vector-model", from: "vector", to: "model", type: "data" },
  { id: "vector-supabase", from: "vector", to: "supabase", type: "data" },
  { id: "pope-github", from: "pope", to: "github", type: "data", label: "CI + PRs" },
  { id: "grokbot-github", from: "grokbot", to: "github", type: "data", label: "Fake / Real research" },
  { id: "github-vercel", from: "github", to: "vercel", type: "deploy", label: "Auto Deploy" },
];

export const SCENARIOS: Scenario[] = [
  {
    id: "day",
    name: "A Day in the Lab",
    glyph: "◉",
    desc: "06:30 scoping → work → evidence gate → 22:00 closure report.",
    steps: [
      { agents: ["hermes", "dexter", "nano"], conns: ["hermes-dexter", "hermes-nano"], line: "06:30: Hermes scopes the day for each droplet." },
      { agents: ["doctor", "finance", "telegram", "dan"], conns: ["finance-doctor", "doctor-telegram", "dan-telegram"], line: "07:00: Doctor sends Dan the CEO Brief, with Finance's spend and revenue line." },
      { agents: ["david", "gsd", "dexter", "nano"], conns: ["gsd-david", "david-dexter", "david-nano"], line: "David turns the plan into issues and assigns them." },
      { agents: ["dexter", "nano", "github", "david"], conns: ["dexter-github", "nano-github", "david-github"], line: "Work lands as PRs. David closes only what has evidence." },
      { agents: ["david", "telegram", "dan"], conns: ["david-telegram", "dan-telegram"], line: "22:00: David files the closure report." },
    ],
  },
  {
    id: "bug-fix",
    name: "Fix a Bug",
    glyph: "⚠",
    desc: "Watchdog catches it → repair → verify → deploy.",
    steps: [
      { agents: ["monitor", "dexter", "nano"], conns: ["monitor-dexter", "monitor-nano"], line: "The 15-minute tailnet audit flags a failing service." },
      { agents: ["doctor", "monitor"], conns: ["doctor-monitor"], line: "Doctor restarts or repairs it on its own." },
      { agents: ["doctor", "david", "dan"], conns: ["doctor-david", "dan-david"], line: "If repair can't fix it, David escalates and Dan is paged." },
      { agents: ["dexter", "github", "pope"], conns: ["dexter-github", "pope-github"], line: "Dexter ships the fix as a PR. CI runs on every push." },
      { agents: ["github", "vercel", "monitor"], conns: ["github-vercel", "monitor-vercel"], line: "Auto-deployed to Vercel. Monitor confirms it is green." },
    ],
  },
  {
    id: "new-feature",
    name: "Ship a Feature",
    glyph: "✦",
    desc: "Dan's idea → issue → build → review → live.",
    steps: [
      { agents: ["dan", "david"], conns: ["dan-david"], line: "Dan gives David a new idea." },
      { agents: ["david", "hermes", "gsd"], conns: ["hermes-david", "gsd-david"], line: "Hermes scopes it; GSD breaks it into issues small enough to close." },
      { agents: ["david", "autoforge", "model"], conns: ["david-autoforge", "autoforge-model", "model-david"], line: "AutoForge writes the code on the model the routing policy picks." },
      { agents: ["autoforge", "github", "pope"], conns: ["autoforge-github", "pope-github"], line: "Pushed to GitHub. CI checks every PR." },
      { agents: ["github", "vercel", "david"], conns: ["github-vercel", "david-github"], line: "David verifies the evidence. Vercel ships it." },
    ],
  },
  {
    id: "learning",
    name: "Learn & Improve",
    glyph: "◈",
    desc: "Memory curation → model routing → a smarter fleet.",
    steps: [
      { agents: ["vector", "supabase"], conns: ["vector-supabase"], line: "Vector curates the team's memory twice a week." },
      { agents: ["vector", "model"], conns: ["vector-model"], line: "Model probes every provider daily and keeps routing free-first." },
      { agents: ["model", "david", "hermes"], conns: ["model-david", "hermes-david"], line: "Hermes runs the Sunday review; the new policy reaches every agent." },
    ],
  },
];

// Avatar treatment per agent
export type AvatarSpec = { src?: string; crest?: boolean; glyph?: string; palette?: [string, string, string] };
export const AVATARS: Record<string, AvatarSpec> = {
  dan:    { src: "/avatars/dan.jpg" },
  dexter: { src: "/avatars/dexter.jpg" },
  nano:   { crest: true, glyph: "⎔", palette: ["#7c3aed", "#a855f7", "#ec4899"] },
  david:  { crest: true, glyph: "✦", palette: ["#166534", "#22c55e", "#d4a017"] },
  hermes: { crest: true, glyph: "ℋ", palette: ["#78350f", "#d4a017", "#fef3c7"] },
};

// Top-to-bottom chain of command. Order inside a tier keeps related nodes close to cut edge crossings.
export const TIERS: Tier[] = [
  { id: "command", label: "Command", caption: "Dan and the channel he steers from", nodes: ["telegram", "dan"] },
  { id: "orchestration", label: "Orchestration", caption: "Fleet brain on the Mac Studio", nodes: ["david", "mac-studio", "hermes"] },
  { id: "leads", label: "Droplet agents", caption: "Two Frankfurt droplets, one lane each", nodes: ["dexter", "nano"] },
  { id: "support", label: "Support layer", caption: "Keeps the fleet healthy, current and on budget", nodes: ["monitor", "doctor", "finance", "gsd", "autoforge", "model", "vector", "ssh", "grokbot"] },
  { id: "infra", label: "Infrastructure", caption: "Where code and data land", nodes: ["github", "pope", "vercel", "supabase"] },
];

// Large nodes anchor the map; channels and support services render smaller.
export const NODE_SIZE: Record<"sm" | "md" | "lg", number> = { sm: 40, md: 48, lg: 60 };
export const LARGE_NODES = new Set(["dan", "david", "mac-studio", "hermes"]);

export function nodeSize(agent: EcoAgent): number {
  if (LARGE_NODES.has(agent.id)) return NODE_SIZE.lg;
  return agent.type === "support" || agent.type === "channel" ? NODE_SIZE.sm : NODE_SIZE.md;
}

// "DansLabAutoForge" reads as "AutoForge" on the map; the side panel keeps the full name.
export const shortName = (name: string) => name.replace(/^DansLab(?=[A-Z])/, "");

/** Everyone an agent works with, whichever side the connection is drawn from. */
export function connectionsOf(id: string): readonly { id: string; name: string; label?: string; type: ConnType }[] {
  return CONNECTIONS.filter((c) => c.from === id || c.to === id).map((c) => {
    const other = c.from === id ? c.to : c.from;
    return { id: c.id, name: shortName(AGENT_MAP.get(other)?.name ?? other), label: c.label, type: c.type };
  });
}
