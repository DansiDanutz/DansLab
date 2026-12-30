// The figures behind /ai-agent-costs. Every input is stated in the film below, published on
// 30 July 2026; everything else is calculated here, so the page cannot disagree with itself.
// They describe that month. Do not update them to today's prices: write a new audit instead.
export const COST_AUDIT_PATH = "/ai-agent-costs";
export const COST_AUDIT_TITLE = "AI Agent Cost Breakdown: 8 Agents vs 8 People";
export const COST_AUDIT_DESCRIPTION =
  "What eight AI agents cost Dan's Lab in July 2026: $1,242 a month, line by line, next to eight salaried people, and what that comparison leaves out.";
export const COST_AUDIT_FILM_ID = "_GpMd6nfCFg";

export type CostLine = Readonly<{ item: string; note?: string; monthly: number }>;
export type CostGroup = Readonly<{ name: string; lines: readonly CostLine[] }>;

export const AI_BILL: readonly CostGroup[] = [
  {
    name: "Computers",
    lines: [
      { item: "Mac Studio", note: "Purchase price spread over three years", monthly: 153 },
      { item: "Mac Mini", note: "$800, spread the same way", monthly: 22 },
      { item: "Four cloud servers", note: "Three at $48, one at $96", monthly: 240 },
    ],
  },
  {
    name: "AI subscriptions",
    lines: [
      { item: "Claude Max", note: "Two accounts at $200", monthly: 400 },
      { item: "ChatGPT Pro", monthly: 200 },
      { item: "GLM coding plan", note: "Paid yearly", monthly: 30 },
      { item: "Kimi", monthly: 20 },
    ],
  },
  {
    name: "Tools and services",
    lines: [
      { item: "Manus", monthly: 39 },
      { item: "Supabase", monthly: 25 },
      { item: "ElevenLabs", monthly: 22 },
      { item: "Vercel", monthly: 20 },
      { item: "Perplexity", monthly: 20 },
      { item: "Kilo", monthly: 20 },
      { item: "Firecrawl", monthly: 16 },
      { item: "Domains and small items", monthly: 15 },
    ],
  },
];

export type Seat = Readonly<{ agent: string; role: string; salary: number }>;

// Memo's salary is not said aloud in the film. $110,000 is what its payroll total leaves for him.
export const SEATS: readonly Seat[] = [
  { agent: "Hermes", role: "Chief of staff", salary: 160_000 },
  { agent: "David", role: "Engineering manager", salary: 145_000 },
  { agent: "Doctor", role: "On-call reliability engineer", salary: 140_000 },
  { agent: "Dexter", role: "Senior backend engineer", salary: 135_000 },
  { agent: "Sienna", role: "Crypto developer and tester", salary: 120_000 },
  { agent: "Memo", role: "Automation engineer", salary: 110_000 },
  { agent: "Nano", role: "Platform engineer", salary: 110_000 },
  { agent: "Finance", role: "Cost analyst", salary: 95_000 },
];

const MONTHS = 12;
/** Tax and benefits on top of salary: the rate the film's hourly figures and total work out to. */
export const LOADING = 0.3;
export const OFFICE_COSTS = 10_749; // as totalled in the film; the items it reads out come to 10,716
/** The film's estimate, not a measurement: what an agent's hour is worth next to a person's. */
export const AGENT_HOUR_VALUE = 0.4;

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

export const groupTotal = (group: CostGroup) => sum(group.lines.map((line) => line.monthly));
export const seatMonthly = (seat: Seat) => (seat.salary * (1 + LOADING)) / MONTHS;

export const AI_MONTHLY = sum(AI_BILL.map(groupTotal));
export const PAYROLL_MONTHLY = sum(SEATS.map(seatMonthly));
export const PEOPLE_MONTHLY = PAYROLL_MONTHLY + OFFICE_COSTS;

// People: a 40-hour week, less 25 days of holiday and 6 sick days. Agents: 24 hours, 30 days.
export const PEOPLE_HOURS = (SEATS.length * 8 * (52 * 5 - 25 - 6)) / MONTHS;
export const AGENT_HOURS = SEATS.length * 24 * 30;

/** What an hour of finished work costs from the agents, if an hour of theirs is worth `value` of a person's. */
export const agentHourCost = (value: number) => AI_MONTHLY / (AGENT_HOURS * value);
export const PEOPLE_HOUR_COST = PEOPLE_MONTHLY / PEOPLE_HOURS;

export const dollars = (amount: number, cents = false) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(amount);
export const count = (amount: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
