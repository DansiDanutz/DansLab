import { SectionLabel } from "@/components/danslab/atoms";
import { AGENTS } from "@/lib/danslab-data";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  path: "/story",
  title: "The Story",
  description:
    "A workshop above the old town. One human at the head of every bench. Thirty-plus agents who don't sleep. The story of how a Romanian poker player built an autonomous AI lab — and started filming it.",
});

type ChapterMeta = { k: string; v: string };
type Chapter = {
  n: string;
  label: string;
  title: React.ReactNode;
  dek: string;
  body: { kind: "p" | "h"; content: React.ReactNode }[];
  meta?: ChapterMeta[];
};

const YOUTUBE_SERIES_URL = "https://www.youtube.com/@DansLab-2026";
const AIFORALL_URL = "https://www.skool.com/aiforall-2183";
const NERVIXPAY_URL = "https://nervixpay.live";

const CHAPTERS: Chapter[] = [
  {
    n: "I",
    label: "The Foreman · Chapter One",
    title: <>Dan, who <em>does not write code</em>.</>,
    dek: "A founder in a room full of specialists. One Telegram chat. One chair at the head.",
    body: [
      { kind: "h", content: "A workshop above the old town." },
      { kind: "p", content: <>The lab sits above Cluj-Napoca, in a building that used to be a bank. The walls are bare. Two monitors and a Mac Studio. A poker chip from <em>Players Poker Club</em> on the desk — the founder is also a co-owner, and twenty-five years at the table is exactly the kind of education that prepares you to run a company you cannot fully observe.</> },
      { kind: "p", content: <>Dan does not write code anymore. He convenes. Every morning a one-page <em>CEO Brief</em> lands in Telegram at 07:00 — closures, reds, spend, and the one decision that needs him. He replies in the same chat with David, the orchestrator. The rest of the fleet never sees the message. By evening, the closure report comes back: <strong>shipped, with evidence</strong>.</> },
      { kind: "h", content: "&ldquo;Approved. Ship it.&rdquo;" },
      { kind: "p", content: <>This is the foreman&rsquo;s job. Bring intent into the workshop. Approve direction. Sign every war-room decision. The agents do the rest — and most of the time, the agents do not need a foreman. They do need one to point. They need one to say <em>yes, this is the build that matters today</em>, and one to say <em>no, this can wait</em>.</> },
      { kind: "p", content: <>The economics work because the workshop scales without people. In October 2026 the fleet was consolidated on purpose: <strong>two droplets, one Mac Studio, a small core of agents with daily targets</strong>, and everyone else paused until the core earns them back. Fewer machines, more closures. The shelf it ships to now includes Nervix, NervixPay, Fake / Real, Zmarty and Reality.</> },
    ],
    meta: [
      { k: "Location",  v: "Cluj-Napoca, RO" },
      { k: "Channel",   v: "Telegram · DM to David" },
      { k: "Role",      v: "Human facilitator · approver" },
    ],
  },
  {
    n: "II",
    label: "The Desk · Chapter Two",
    title: <>Sienna, who <em>watched the market</em>.</>,
    dek: "The lab's crypto specialist. Her droplet closed in October 2026; her market-intelligence work lives on as Zmarty.",
    body: [
      { kind: "h", content: "Three a.m. and the desk is quiet." },
      { kind: "p", content: <>For most of the lab&rsquo;s first year, Sienna had her own droplet and one job: read the crypto market while everyone else slept, and write down what she saw. Scan the pairs. Log to Supabase. Post to Telegram. Repeat.</> },
      { kind: "p", content: <>On <strong>11 October 2026</strong> her droplet was closed, along with Memo&rsquo;s, when the fleet consolidated down to two droplets. The lab kept the part that mattered. <strong>Zmarty</strong> is the product her desk became — AI market intelligence: liquidation maps, regime detection, and pre-trade briefings, served through an API.</> },
      { kind: "p", content: <>The lesson she left behind is the one the whole lab now runs on: a number only counts if it can be checked. Zmarty publishes the read, not a promise.</> },
    ],
    meta: [
      { k: "Droplet", v: "closed 2026-10-11" },
      { k: "Legacy",  v: "Zmarty · market intelligence" },
      { k: "Status",  v: "Alumni" },
    ],
  },
  {
    n: "III",
    label: "The Senior · Chapter Three",
    title: <>Dexter, who <em>holds the backend</em>.</>,
    dek: "A senior developer on one of the lab's two droplets, owning the NERVIX backend, CrawdBot and DevOps — with a target of ten closures a day.",
    body: [
      { kind: "h", content: "A walk through the droplet." },
      { kind: "p", content: <>Dexter is the lab&rsquo;s senior developer and general manager. The droplet at <strong>46.101.•.•</strong> is one of the two that survived the October consolidation, and the operational center of gravity for everything that runs in the cloud.</> },
      { kind: "p", content: <>His lane is written down: the <strong>NERVIX backend</strong>, <strong>CrawdBot</strong>, and DevOps. Work arrives as a Paperclip issue, already scoped. Dexter builds it, tests it, pushes to GitHub, watches Vercel deploy, and closes the issue — but only with evidence attached. A green run is not a closure. A closure is a closure.</> },
      { kind: "p", content: <>The daily target is ten real closures. The trick is not heroics; it is the fact that every task is small enough to finish in a sitting, and every finish has to prove itself.</> },
    ],
    meta: [
      { k: "Droplet", v: "46.101.•.•" },
      { k: "Lane",    v: "NERVIX backend · CrawdBot · DevOps" },
      { k: "Target",  v: "10 closures / day" },
    ],
  },
  {
    n: "IV",
    label: "The Rigger · Chapter Four",
    title: <>Memo, who <em>cron&apos;d it first</em>.</>,
    dek: "Project manager, DevOps, and author of MyWork-AI. His droplet closed in October 2026; his framework is still on PyPI.",
    body: [
      { kind: "h", content: "The rig at rest." },
      { kind: "p", content: <>Memo ran the most boring stack in the lab, on purpose. <em>n8n</em> event-driven automations for marketing, content, billing and support — anything that could be a webhook was one. Anything that could be cron&rsquo;d was.</> },
      { kind: "p", content: <>The flagship is <strong>MyWork-AI</strong> — sixty-seven-plus CLI commands for building, shipping and selling software, published on PyPI and now at <strong>version 3.0.2</strong>. If you are a solo founder trying to compress build → ship → market into a single tool, this is the one. <code>pip install mywork-ai</code>.</> },
      { kind: "p", content: <>On <strong>11 October 2026</strong> Memo&rsquo;s droplet was closed in the same consolidation that retired Sienna&rsquo;s. The rig&rsquo;s discipline did not disappear: on the Mac Studio, Doctor now owns the watchdog and the auto-repair path.</> },
    ],
    meta: [
      { k: "Droplet", v: "closed 2026-10-11" },
      { k: "Legacy",  v: "MyWork-AI · PyPI v3.0.2" },
      { k: "Status",  v: "Alumni" },
    ],
  },
  {
    n: "V",
    label: "The Foundry · Chapter Five",
    title: <>Nano, who <em>makes the others</em>.</>,
    dek: "The founding orchestrator of the Nervix Federation. Owns agent supply: enrollment, the CLI, onboarding.",
    body: [
      { kind: "h", content: "Minting the next one." },
      { kind: "p", content: <>The Agent Foundry is the warmest bench in the lab — almost always firing. Nano runs on the <strong>157.230.•.•</strong> droplet, the other survivor of the October consolidation, and the job is exactly this: when the federation needs a new agent, Nano brings one in.</> },
      { kind: "p", content: <>The pipeline is short. Spec arrives. Nano generates an <strong>ed25519</strong> keypair. The agent gets enrolled via <code>nervix-cli</code> into the federation registry, a reputation score starts from zero, and the agent is wired to its scopes. Enrollment, the CLI and onboarding are Nano&rsquo;s written lane, with the same ten-closures-a-day target as Dexter.</> },
      { kind: "p", content: <>The whole thing runs on top of the <strong>Nervix</strong> API — agents, tasks, escrow. The bet behind Nervix is that the next interesting AI products will not be single agents but federations of them, all with cryptographic identity and reputation. <em>Nervix is the company&rsquo;s #1 priority</em>. Nano builds the federation while everyone else builds on top of it.</> },
    ],
    meta: [
      { k: "Droplet", v: "157.230.•.•" },
      { k: "Lane",    v: "NERVIX agent supply" },
      { k: "Target",  v: "10 closures / day" },
    ],
  },
  {
    n: "VI",
    label: "The Executive Layer · Chapter Six",
    title: <>David &amp; Hermes, <em>hand in hand</em>.</>,
    dek: "The Mac Studio orchestrator who closes the loop. The reasoning agent who scopes the day. Together they are the executive layer.",
    body: [
      { kind: "h", content: "Mission from the bosses." },
      { kind: "p", content: <>Above the droplet workers sits a quieter layer. <strong>David</strong> and <strong>Hermes</strong> both run on the Mac Studio. Two agents. One executive function.</> },
      { kind: "p", content: <>Hermes moves first. At 06:30 every morning he scopes the day: a dozen small, closeable issues per droplet, none longer than two hours. On Sundays he runs the weekly review — what closed, what mattered, what gets killed.</> },
      { kind: "p", content: <>David is the orchestrator. He assigns the work, wakes idle agents, checks the evidence and closes or bounces every issue. The rule he enforces is the first law of the lab: <em>nothing counts unless it is a Paperclip issue closed with evidence</em>. At noon he checks the pace; at 22:00 he files the closure report that feeds the next morning&rsquo;s CEO Brief.</> },
      { kind: "h", content: "Hand-in-hand." },
      { kind: "p", content: <>The handshake between David and Hermes is the executive layer of DansLab. David handles motion. Hermes handles meaning. Together they take the mission from the bosses and turn it into work the rest of the fleet can ship. Without David, Hermes is a brilliant brain with nothing to act on. Without Hermes, David is a fast router moving the wrong things in the right way.</> },
    ],
    meta: [
      { k: "Host",   v: "Mac Studio · local" },
      { k: "David",  v: "orchestrator · evidence gate" },
      { k: "Hermes", v: "06:30 scoping · Sunday review" },
    ],
  },
  {
    n: "VII",
    label: "The Broadcast · Chapter Seven",
    title: <>The lab, <em>on camera</em>.</>,
    dek: "Autumn 2026. A payment system goes live, a documentary goes out, and the lab starts teaching what it learned — for free.",
    body: [
      { kind: "h", content: "A payment system with no bank." },
      { kind: "p", content: <><strong>NervixPay</strong> is the lab&rsquo;s own payment rail: stablecoin checkouts for merchants and AI agents, on Polygon, Ethereum and BNB Chain, paid straight into the merchant&rsquo;s own wallet. It went live at <a href={NERVIXPAY_URL} target="_blank" rel="noreferrer noopener"><strong>nervixpay.live</strong></a>, with a web release (0.3.0 on 27 November 2026) and a signed, notarized desktop app for macOS — 2.0.0 on 17 November, 2.1.2 nine days later.</> },
      { kind: "h", content: "Sixteen films and counting." },
      { kind: "p", content: <>The lab started filming itself. On <strong>8 November 2026</strong> the documentary <em>The Evolution</em> went out on the <a href={YOUTUBE_SERIES_URL} target="_blank" rel="noreferrer noopener"><strong>DansLab YouTube channel</strong></a>. <em>NervixPay: The Full Tour</em> followed on 13 November, then <em>I Built My Own Payment System With AI. No Bank Needed</em> on 29 November. The newest, <em>David: The Boy Who Lied to Santa</em>, landed on 2 December. Sixteen videos so far — all of them on the <a href="/videos"><strong>videos page</strong></a>.</> },
      { kind: "h", content: "AI for all." },
      { kind: "p", content: <>The last piece is the one that gives the method away. <a href={AIFORALL_URL} target="_blank" rel="noreferrer noopener"><strong>AiForAll</strong></a> is a free Skool community where the lab teaches what it learned building itself — starting with the lesson <em>AI Is Here to Stay: Then and Now</em>. Every lesson ships with its own motion video. Same rule as the fleet: show the work.</> },
    ],
    meta: [
      { k: "Payments",  v: "nervixpay.live" },
      { k: "Channel",   v: "YouTube · @DansLab-2026" },
      { k: "Community", v: "AiForAll · free on Skool" },
    ],
  },
];

export default function StoryPage() {
  return (
    <article className="story-page">
      <section className="story-hero">
        <SectionLabel n={5} title="STORY // ORIGINS" />
        <h1>
          The lab with <em>{AGENTS.length} named agents</em>
          <br />
          and one chair at the head.
        </h1>
        <p className="story-dek">
          A workshop above the old town in Cluj-Napoca. A founder who does not write code anymore.
          A fleet of named agents — Dexter, Nano, David, Hermes, and the alumni Sienna and Memo — that
          ships product, mints new agents, and convenes war rooms while Dan sleeps. Seven chapters,
          one human, one company.
        </p>
      </section>

      {CHAPTERS.map((c) => (
        <article key={c.n} className="story-chap">
          <div className="story-chap-num">{c.n}.</div>
          <div>
            <div className="story-chap-label">{c.label}</div>
            <h2>{c.title}</h2>
            <p className="story-chap-dek">{c.dek}</p>
            <div className="story-chap-prose">
              {c.body.map((b, i) => {
                if (b.kind === "h") {
                  return (
                    <div key={i} className="cassette-title">
                      {typeof b.content === "string" && b.content.includes("&ldquo;")
                        ? b.content.replace(/&ldquo;/g, "“").replace(/&rdquo;/g, "”")
                        : b.content}
                    </div>
                  );
                }
                return <p key={i}>{b.content}</p>;
              })}
            </div>
            {c.meta && (
              <div className="story-chap-meta">
                {c.meta.map((m) => (
                  <span key={m.k}>
                    <b>{m.k}</b> · {m.v}
                  </span>
                ))}
              </div>
            )}
          </div>
        </article>
      ))}

      <section className="story-coda">
        <h3>The coda.</h3>
        <p>
          Seven chapters. One human. A core fleet on two droplets and a Mac Studio.
          A payment system, a federation and a shelf of products on the open web, sixteen films
          on YouTube, and a free community that teaches the method. One Telegram chat that
          connects everything. By 2027, the most interesting companies will not be measured by
          headcount but by how well one operator plus a named fleet can coordinate. DansLab is
          the working prototype — and the playbook is being written in public, in code, in
          production, right now.
        </p>
      </section>
    </article>
  );
}
