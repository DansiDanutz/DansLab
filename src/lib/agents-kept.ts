// The facts behind /ai-agents-worth-keeping. The July counts and jobs are stated in the cost film of
// 30 July 2026, the later column in /story, /lab and the film of 25 October 2026. They describe those
// dates: do not update them to today's fleet, write a new article instead.
export const AGENTS_KEPT_PATH = "/ai-agents-worth-keeping";
export const AGENTS_KEPT_TITLE = "Which AI Agents Are Worth Keeping? 76 Down to 8";
export const AGENTS_KEPT_DESCRIPTION =
  "Dan's Lab defined 76 AI agents and had 8 running in July 2026. What each one did, what is known about the cuts, and which were still at work in October.";
export const AGENTS_KEPT_FILM_ID = "y3e9QFena_o";

export const JULY_COUNT = { defined: 76, setUp: 39, paused: 31, running: 8 } as const;

export type KeptAgent = Readonly<{ name: string; july: string; october: string }>;

export const RUNNING_AGENTS: readonly KeptAgent[] = [
  { name: "Hermes", july: "Decides what the work is", october: "Still running; took over from OpenClaw" },
  { name: "David", july: "Hands out work and checks the proof", october: "Still running" },
  { name: "Dexter", july: "Backend and deployment", october: "Server kept; now runs the video pipeline" },
  { name: "Nano", july: "Brings new agents into Nervix", october: "Server kept; now runs payment operations" },
  { name: "Memo", july: "Automation; his own project already frozen", october: "Server closed on 11 October" },
  { name: "Sienna", july: "Moved from trading to checking others' work", october: "Server closed on 11 October" },
  { name: "Doctor", july: "Restarts whatever breaks", october: "Watchdog and repairs" },
  { name: "Finance", july: "Reports spending twice a day", october: "No dated update published" },
];
