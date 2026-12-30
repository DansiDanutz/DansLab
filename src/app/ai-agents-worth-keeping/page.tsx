import Link from "next/link";

import { SectionLabel } from "@/components/danslab/atoms";
import { JsonLd } from "@/components/danslab/JsonLd";
import {
  AGENTS_KEPT_DESCRIPTION, AGENTS_KEPT_FILM_ID, AGENTS_KEPT_PATH, AGENTS_KEPT_TITLE, JULY_COUNT, RUNNING_AGENTS,
} from "@/lib/agents-kept";
import { COST_AUDIT_FILM_ID, COST_AUDIT_PATH } from "@/lib/cost-audit";
import { filmPath } from "@/lib/films";
import { pageMetadata } from "@/lib/page-metadata";
import { articleJsonLd } from "@/lib/structured-data";
import "@/styles/article.css";

export const metadata = pageMetadata({ path: AGENTS_KEPT_PATH, title: AGENTS_KEPT_TITLE, description: AGENTS_KEPT_DESCRIPTION });

const survivorsFilm = filmPath(AGENTS_KEPT_FILM_ID);
const costFilm = filmPath(COST_AUDIT_FILM_ID);
const firstFilm = filmPath("ltgWeXOT1ZQ");
const playerFilm = filmPath("EZpbSjmJeOI");
const paymentFilm = filmPath("x9gel9kZz14");

export default function AgentsWorthKeepingPage() {
  return (
    <article className="article">
      <JsonLd data={articleJsonLd({ path: AGENTS_KEPT_PATH, headline: AGENTS_KEPT_TITLE, description: AGENTS_KEPT_DESCRIPTION, filmId: AGENTS_KEPT_FILM_ID })} />
      <header>
        <SectionLabel n={1} title="THE FLEET // JULY TO OCTOBER 2026" />
        <h1>We defined {JULY_COUNT.defined} AI agents. Eight were running.</h1>
        <p className="article-lede">
          Setting up an agent costs almost nothing, so they pile up. By October 2026, two of the eight had lost their servers.
          This page shows what each one did, and what is known about why the others stopped.
        </p>
        <p className="article-note">
          The July counts come from the film <Link href={costFilm}>AI: $1,242/Month vs Humans: $109,958/Month</Link>, published on{" "}
          <time dateTime="2026-07-30">30 July 2026</time>. The early history comes from{" "}
          <Link href={survivorsFilm}>I Tested 30 AI Agents. Only 3 Survived</Link>, published on <time dateTime="2026-07-29">29 July 2026</time>.
          That title is a headline, not a result: the film follows three servers and shows no test of thirty agents.
        </p>
      </header>

      <section aria-labelledby="counts">
        <h2 id="counts">From {JULY_COUNT.defined} to {JULY_COUNT.running}</h2>
        <table>
          <caption>The lab&rsquo;s agents, July 2026</caption>
          <thead><tr><th scope="col">Stage</th><th scope="col">Agents</th></tr></thead>
          <tbody>
            <tr><th scope="row">Defined in the configuration</th><td>{JULY_COUNT.defined}</td></tr>
            <tr><th scope="row">Fully set up<span>With an identity and a record</span></th><td>{JULY_COUNT.setUp}</td></tr>
            <tr><th scope="row">Of those, paused</th><td>{JULY_COUNT.paused}</td></tr>
          </tbody>
          <tfoot><tr><th scope="row">Running</th><td>{JULY_COUNT.running}</td></tr></tfoot>
        </table>
        <p>
          The film calls the pause the hardest decision in the system, and the most correct one. Its reason is not money: the
          paused agents cost almost nothing to keep. In the film&rsquo;s words, &ldquo;agents don&rsquo;t cost money, they cost attention&rdquo;.
        </p>
      </section>

      <section aria-labelledby="first">
        <h2 id="first">The first three machines</h2>
        <p>The lab began with rented servers, one agent on each.</p>
        <table className="article-words">
          <caption>What happened to each, as the film tells it</caption>
          <thead><tr><th scope="col">Machine</th><th scope="col">What happened</th></tr></thead>
          <tbody>
            <tr><th scope="row">Nano</th><td>Hacked by the first morning</td></tr>
            <tr><th scope="row">Memo</th><td>Rented next, and hacked by the following morning</td></tr>
            <tr><th scope="row">Dexter</th><td>Locked down before anything else was done, and still working the next day</td></tr>
          </tbody>
        </table>
        <p>
          The film gives no sign that Dexter was a better agent. All three ran the same software, OpenClaw. The difference it
          names is that Dexter&rsquo;s machine was secured first.
        </p>
        <p>
          The film then says that Dexter reached the two broken servers through a shared group chat and repaired them without being
          asked. No log of that night has been published. Afterwards, Dexter was put in charge of keeping the other machines alive.
        </p>
      </section>

      <section aria-labelledby="eight">
        <h2 id="eight">The eight that were running</h2>
        <table className="article-words">
          <caption>Their jobs in July, and where they stood by October 2026</caption>
          <thead><tr><th scope="col">Agent</th><th scope="col">July</th><th scope="col">October</th></tr></thead>
          <tbody>
            {RUNNING_AGENTS.map(({ name, july, october }) => (
              <tr key={name}><th scope="row">{name}</th><td>{july}</td><td>{october}</td></tr>
            ))}
          </tbody>
        </table>
        <p>
          Two of the eight checked other agents&rsquo; work: David, who closed tasks or sent them back, and Sienna, who was moved to
          quality control. The film is blunt about why such a job exists: &ldquo;You don&rsquo;t create that seat unless you need it.&rdquo;
        </p>
      </section>

      <section aria-labelledby="working">
        <h2 id="working">How the lab decides if an agent is working</h2>
        <dl className="article-list">
          <div><dt>Closed with proof</dt><dd>A task counts only when it is finished and the evidence is attached. A successful run does not count. Neither does a sign that the agent is still switched on.</dd></div>
          <div><dt>A daily target</dt><dd>Each server had a quota of ten finished tasks a day.</dd></div>
          <div><dt>Scores from the other agents</dt><dd>Every day, each of the four servers was to audit the other three and score them on a leaderboard. The films describe the rule. No scores have been published.</dd></div>
        </dl>
        <p>
          The lab learned how much the first rule matters by failing to watch it. On 29 June 2026 one faulty change stopped tasks
          from closing. Finished work fell to zero, and nobody noticed for days, because every machine still reported that it was
          healthy. An alarm now watches for it.
        </p>
      </section>

      <section aria-labelledby="since">
        <h2 id="since">What changed since</h2>
        <p>
          On 11 October 2026 the lab closed Memo&rsquo;s and Sienna&rsquo;s servers and kept Dexter&rsquo;s and Nano&rsquo;s, as told in{" "}
          <Link href="/story">the story</Link>. Two weeks later <Link href={paymentFilm}>another film</Link> gave the new rule: each
          server works on exactly one priority, and no agent runs just because it exists.
        </p>
        <p>
          The same film says OpenClaw, the software the lab started on, was costing more time than it saved. Hermes replaced it.
        </p>
        <p>
          Closing a server did not end the work done on it. Memo&rsquo;s framework, MyWork-AI, is still{" "}
          <a href="https://pypi.org/project/mywork-ai/" target="_blank" rel="noopener noreferrer">on PyPI</a>. The market reading
          Sienna did became <Link href="/products/zmarty">Zmarty</Link>. The other agents on the roster stay paused until the core
          group holds its targets.
        </p>
      </section>

      <section aria-labelledby="unknown">
        <h2 id="unknown">What we don&rsquo;t know</h2>
        <dl className="article-list">
          <div><dt>Why each agent was paused</dt><dd>The films give one reason for all {JULY_COUNT.paused}: attention. They do not name them or give a reason for each.</dd></div>
          <div><dt>Why Memo and Sienna, and not the other two</dt><dd>The story calls it a planned consolidation and says no more. Memo&rsquo;s project was already frozen in July, but no source says that was the reason.</dd></div>
          <div><dt>Whether fewer agents finish more</dt><dd>The lab wanted &ldquo;fewer machines, more closures&rdquo;. No count from before and after has been published.</dd></div>
          <div><dt>How many agents there were at the start</dt><dd>The films say &ldquo;30 plus&rdquo;, 27, 31 and 39 at different points, and do not always count the same thing.</dd></div>
        </dl>
      </section>

      <section aria-labelledby="questions">
        <h2 id="questions">Five questions before you keep an agent</h2>
        <p>These are our reading of what happened above. They are not a tested method.</p>
        <ol className="article-steps">
          <li>Is its machine locked down before it gets any work?</li>
          <li>Can you name its one job in a sentence?</li>
          <li>What proof does it leave when a task is finished?</li>
          <li>Would an alarm tell you if it stopped finishing things while still looking healthy?</li>
          <li>Is it worth the attention it takes, even if it costs nothing to run?</li>
        </ol>
        <p>If the answer to the last one is no, pause it.</p>
      </section>

      <section aria-labelledby="source">
        <h2 id="source">Where this comes from</h2>
        <p>
          The counts are the lab&rsquo;s own, as stated in its films. The configuration behind them is not public. The other counts
          come from <Link href={firstFilm}>the first film</Link> and <Link href={playerFilm}>I Stopped Writing Code</Link>. The October
          changes are on <Link href="/story">the story</Link> and <Link href="/lab">the lab</Link> pages. What the eight cost is in{" "}
          <Link href={COST_AUDIT_PATH}>the cost audit</Link>.
        </p>
        <p><Link href={survivorsFilm}>Watch the film, 6 minutes</Link></p>
      </section>
    </article>
  );
}
