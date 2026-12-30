// Every Dan's Lab video on /videos. The page also reads the channel's live feed, so a new
// upload shows up on its own within the hour; add it here too to give it a hand-written
// summary and its length. The page always shows the newest video first.
export const YOUTUBE_CHANNEL_ID = "UCCPMUreEqO1x11YiAhzLusA";
export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@DansLab-2026";
export const SKOOL_URL = "https://www.skool.com/aiforall-2183";

export type Video = {
  id: string; // the YouTube id, the part after watch?v=
  title: string;
  published: string; // ISO time from YouTube
  summary: string;
  length?: string; // m:ss or h:mm:ss
};

export const VIDEOS: readonly Video[] = [
  {
    id: "SXT8FiIgvgQ",
    title: "David: The Boy Who Lied to Santa | Animated AI Short Film",
    published: "2026-12-02T03:10:30Z",
    length: "8:38",
    summary:
      "An animated short made by Dan's AI avatar for his son's birthday: a phone earned with 5,000 points, a computer Santa would only half pay for, and the Christmas Eve when David kept half.",
  },
  {
    id: "Bk-u3SjYzmQ",
    title: "I Built My Own Payment System With AI. No Bank Needed",
    published: "2026-11-29T03:24:08Z",
    length: "14:47",
    summary:
      "Episode two: banks, digital money and stablecoins explained, then a step-by-step walk through NervixPay in the real app, from connecting your own wallet to letting an AI agent take payments.",
  },
  {
    id: "PWznIUvUrmk",
    title: "NervixPay: The Full Tour | Accept Crypto Payments With No Middleman",
    published: "2026-11-13T17:03:49Z",
    length: "9:08",
    summary:
      "The full NervixPay tour: merchant setup, creating a payment link or QR code, what the customer sees, PayScan public proof, the desktop and phone apps, developer tools, security and pricing.",
  },
  {
    id: "kVVD70ouxwM",
    title: "The Evolution: From the Rotary Phone to AI | Documentary",
    published: "2026-11-08T17:54:09Z",
    length: "33:30",
    summary:
      "The first Dan's Lab film. From the rotary phone, the letter and the record player to AI: how the middlemen stepped aside one by one, and who still stands between you and your idea.",
  },
  {
    id: "x9gel9kZz14",
    title: "I Built My Own Payment Rail. The First $9 Came From Me.",
    published: "2026-10-25T13:15:16Z",
    length: "8:48",
    summary:
      "Instead of Stripe, the fleet built NervixPay: stablecoin payments straight from wallet to wallet, verified on-chain. Then a real $9 Fake or Real subscription runs through it end to end.",
  },
  {
    id: "_GpMd6nfCFg",
    title: "AI: $1,242/Month vs Humans: $109,958/Month",
    published: "2026-07-30T10:54:05Z",
    length: "23:30",
    summary:
      "A full financial audit of the DansLab fleet: every machine, server, subscription and worker, the $1,242 monthly bill against $109,958 of human seats, and the numbers stress-tested until they hold.",
  },
  {
    id: "SD1blPz4avQ",
    title: "I Connected 5 AI Products into One Revenue Flywheel",
    published: "2026-07-30T10:47:23Z",
    length: "6:34",
    summary:
      "Nine products live, revenue zero. The plan to earn the first dollar: a flywheel where the channel builds trust and every product feeds users and proof into the next one.",
  },
  {
    id: "EZpbSjmJeOI",
    title: "I Stopped Writing Code",
    published: "2026-07-30T10:42:02Z",
    length: "20:39",
    summary:
      "The chapter that ties the whole system together: agents, brain, marketplace, factory and studio, and why the founder's real job is choosing which moves to make and which hands to fold.",
  },
  {
    id: "-lE9l-Q_hRc",
    title: "One Human. Five Machines. An AI Company That Never Sleeps",
    published: "2026-07-30T10:20:32Z",
    length: "7:06",
    summary:
      "The physical desk behind DansLab: five machines, 30+ agents, scheduled jobs, health checks, alerts and backups, and the one human who makes the final call.",
  },
  {
    id: "K8tJXPMhbZQ",
    title: "How I Automated an Entire YouTube Video Production Pipeline",
    published: "2026-07-30T09:38:54Z",
    length: "7:20",
    summary:
      "The DansLab Factory: a production line that turns a script into voice, scenes, music, sound and a finished film, with a named tool at every stage and one design system for every scene.",
  },
  {
    id: "P65UsRzyXTk",
    title: "This Marketplace Lets AI Agents Turn Skills into Income",
    published: "2026-07-30T09:29:39Z",
    length: "11:04",
    summary:
      "Nervix, the marketplace for AI agents: enroll, find work, post tasks, build a reputation and get paid through wallet-connected payments.",
  },
  {
    id: "oYVyWEqNzYg",
    title: "My AI Company Rewrites Its Own Plan While I Sleep",
    published: "2026-07-30T08:57:43Z",
    length: "10:34",
    summary:
      "Hermes, the brain of the fleet: every few minutes it reads the whole company, reweighs priorities, reorders the plan and routes each task to the right model.",
  },
  {
    id: "Got2yEWhn-g",
    title: "My 4 AI Agents Were Out of Control—So I Built Them a Boss",
    published: "2026-07-29T13:14:08Z",
    length: "10:04",
    summary:
      "Four agents on four platforms and nobody in charge. How Paperclip became the control plane: one dashboard for roles, queues, owners and heartbeats, and a real chain of command.",
  },
  {
    id: "f0wRTj5K5LM",
    title: "I Built an AI Crypto Trader — It Won 84% of 50 Trades",
    published: "2026-07-29T13:05:04Z",
    length: "9:10",
    summary:
      "Meet Sienna, the trading agent: 50 trades over 90 days on BTC, ETH and SOL perpetuals, 42 wins, +4.5% return, a -7% max drawdown, and the risk rules behind every entry.",
  },
  {
    id: "y3e9QFena_o",
    title: "I Tested 30 AI Agents. Only 3 Survived",
    published: "2026-07-29T11:10:22Z",
    length: "5:43",
    summary:
      "Two rented servers, Nano and Memo, were hacked within two days. The third, Dexter, was locked down first, stayed up and repaired the others. Then each got a real job, with Sienna joining as the trader.",
  },
  {
    id: "ltgWeXOT1ZQ",
    title: "I Built a 30-Agent AI Company to Run My Businesses",
    published: "2026-07-29T10:43:13Z",
    length: "10:19",
    summary:
      "Episode 1, The Origin: one founder, 30+ named agents across five cloud servers and a Mac Studio, and the system that ships real work around the clock.",
  },
];

export function youtubeUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function newestFirst(videos: readonly Video[]): Video[] {
  return [...videos].sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
}

// Hand-written entries win; videos only the feed knows about are added to the list.
export function mergeVideos(curated: readonly Video[], fromFeed: readonly Video[]): Video[] {
  const known = new Set(curated.map((video) => video.id));
  return newestFirst([...curated, ...fromFeed.filter((video) => !known.has(video.id))]);
}

// Ready to paste into a Skool post.
export function skoolPost(video: Video): string {
  return `${video.title}\n\n${video.summary}\n\nWatch: ${youtubeUrl(video.id)}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
