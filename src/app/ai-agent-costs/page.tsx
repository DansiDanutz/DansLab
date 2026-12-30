import Link from "next/link";

import { SectionLabel } from "@/components/danslab/atoms";
import { JsonLd } from "@/components/danslab/JsonLd";
import {
  AGENT_HOURS, AGENT_HOUR_VALUE, AI_BILL, AI_MONTHLY, COST_AUDIT_DESCRIPTION, COST_AUDIT_FILM_ID, COST_AUDIT_PATH, COST_AUDIT_TITLE,
  LOADING, OFFICE_COSTS, PAYROLL_MONTHLY, PEOPLE_HOURS, PEOPLE_HOUR_COST, PEOPLE_MONTHLY, SEATS,
  agentHourCost, count, dollars, groupTotal, seatMonthly,
} from "@/lib/cost-audit";
import { filmPath } from "@/lib/films";
import { pageMetadata } from "@/lib/page-metadata";
import { articleJsonLd } from "@/lib/structured-data";
import "@/styles/article.css";

export const metadata = pageMetadata({ path: COST_AUDIT_PATH, title: COST_AUDIT_TITLE, description: COST_AUDIT_DESCRIPTION });

const percent = (share: number) => `${Math.round(share * 100)}%`;
const OTHER_VALUES = [AGENT_HOUR_VALUE, 0.1, 0.01] as const;
const film = filmPath(COST_AUDIT_FILM_ID);

export default function CostAuditPage() {
  return (
    <article className="article">
      <JsonLd data={articleJsonLd({ path: COST_AUDIT_PATH, headline: COST_AUDIT_TITLE, description: COST_AUDIT_DESCRIPTION, filmId: COST_AUDIT_FILM_ID })} />
      <header>
        <SectionLabel n={1} title="COST AUDIT // JULY 2026" />
        <h1>Eight AI agents cost {dollars(AI_MONTHLY)} a month. Eight people would cost {dollars(PEOPLE_MONTHLY)}.</h1>
        <p className="article-lede">
          Both numbers add up. Neither means that an agent can replace a person. This page shows every line behind them,
          then what the comparison leaves out.
        </p>
        <p className="article-note">
          All figures come from the film <Link href={film}>AI: $1,242/Month vs Humans: $109,958/Month</Link>, published on{" "}
          <time dateTime="2026-07-30">30 July 2026</time>. They describe the lab that month, and the lab has changed since. The film&rsquo;s title
          counts pay, tax and benefits; the larger number above adds office costs.
        </p>
      </header>

      <section aria-labelledby="bill">
        <h2 id="bill">What the agents cost</h2>
        <p>
          More than half of the bill is AI subscriptions. They cost a fixed price a month, and the cheap ones are asked first. The
          two $200 Claude accounts are the fallback for work the cheaper models fail at.
        </p>
        <table>
          <caption>The lab&rsquo;s monthly bill, July 2026</caption>
          <thead><tr><th scope="col">Item</th><th scope="col">Per month</th></tr></thead>
          {AI_BILL.map((group) => (
            <tbody key={group.name}>
              <tr className="article-group"><th scope="rowgroup">{group.name}</th><td>{dollars(groupTotal(group))}</td></tr>
              {group.lines.map((line) => (
                <tr key={line.item}>
                  <th scope="row">{line.item}{line.note ? <span>{line.note}</span> : null}</th>
                  <td>{dollars(line.monthly)}</td>
                </tr>
              ))}
            </tbody>
          ))}
          <tfoot><tr><th scope="row">Total</th><td>{dollars(AI_MONTHLY)}</td></tr></tfoot>
        </table>
      </section>

      <section aria-labelledby="people">
        <h2 id="people">What eight people would cost</h2>
        <p>
          The film gives each agent the job title a person in that seat would have, with a yearly salary and {percent(LOADING)} on top
          for tax and benefits. The salaries are the film&rsquo;s own assumptions. It names no source or country for them.
        </p>
        <table>
          <caption>The same eight seats, filled by people</caption>
          <thead><tr><th scope="col">Seat</th><th scope="col">Salary a year</th><th scope="col">Per month, with tax</th></tr></thead>
          <tbody>
            {SEATS.map((seat) => (
              <tr key={seat.agent}>
                <th scope="row">{seat.role}<span>{seat.agent}&rsquo;s seat</span></th>
                <td>{dollars(seat.salary)}</td>
                <td>{dollars(seatMonthly(seat))}</td>
              </tr>
            ))}
            <tr className="article-group"><th scope="row">Payroll</th><td /><td>{dollars(PAYROLL_MONTHLY)}</td></tr>
            <tr><th scope="row">Office, laptops, software, accounting, hiring and HR</th><td /><td>{dollars(OFFICE_COSTS)}</td></tr>
          </tbody>
          <tfoot><tr><th scope="row">Total</th><td /><td>{dollars(PEOPLE_MONTHLY)}</td></tr></tfoot>
        </table>
        <p className="article-note">
          The film does not say the automation engineer&rsquo;s salary aloud. {dollars(110_000)} is what its payroll total leaves for that seat.
          The six office costs it reads out come to $33 less than the {dollars(OFFICE_COSTS)} it gives as their total, which is used here.
        </p>
      </section>

      <section aria-labelledby="hour">
        <h2 id="hour">The cost of an hour of work</h2>
        <p>
          Agents run day and night, so they have more hours. An hour from an agent is also worth less: work gets stuck, or comes
          back to be done again. The film counts an agent&rsquo;s hour as {percent(AGENT_HOUR_VALUE)} of a senior person&rsquo;s.
          That share is a judgement, not a measurement.
        </p>
        <table>
          <caption>One month, side by side</caption>
          <thead><tr><td /><th scope="col">Eight agents</th><th scope="col">Eight people</th></tr></thead>
          <tbody>
            <tr><th scope="row">Cost</th><td>{dollars(AI_MONTHLY)}</td><td>{dollars(PEOPLE_MONTHLY)}</td></tr>
            <tr><th scope="row">Hours available<span>People: 40-hour weeks, less 25 days off and 6 sick days</span></th><td>{count(AGENT_HOURS)}</td><td>{count(PEOPLE_HOURS)}</td></tr>
            <tr><th scope="row">Hours after the {percent(AGENT_HOUR_VALUE)} discount</th><td>{count(AGENT_HOURS * AGENT_HOUR_VALUE)}</td><td>{count(PEOPLE_HOURS)}</td></tr>
          </tbody>
          <tfoot><tr><th scope="row">Cost per hour of work</th><td>{dollars(agentHourCost(AGENT_HOUR_VALUE), true)}</td><td>{dollars(PEOPLE_HOUR_COST, true)}</td></tr></tfoot>
        </table>
        <p>
          Since {percent(AGENT_HOUR_VALUE)} is a guess, here is the same sum with harsher ones. The film does not do this step; the
          arithmetic is ours.
        </p>
        <table>
          <caption>If an agent&rsquo;s hour is worth less</caption>
          <thead><tr><th scope="col">Worth, next to a person&rsquo;s hour</th><th scope="col">Cost per hour of work</th></tr></thead>
          <tbody>
            {OTHER_VALUES.map((value) => (
              <tr key={value}><th scope="row">{percent(value)}</th><td>{dollars(agentHourCost(value), true)}</td></tr>
            ))}
          </tbody>
        </table>
        <p>
          The agents stay cheaper even at 1%. So price is not the open question. The open question is which work they can finish at all.
        </p>
      </section>

      <section aria-labelledby="missing">
        <h2 id="missing">What the comparison leaves out</h2>
        <dl className="article-list">
          <div><dt>Dan&rsquo;s time</dt><dd>One person sets the direction, approves the work and steps in when it breaks. The film says a human still does about a tenth of the work. The bill has no line for it.</dd></div>
          <div><dt>Building it</dt><dd>The months spent setting up the agents are not in the monthly figure.</dd></div>
          <div><dt>Power, internet and pay-per-use AI</dt><dd>None of them has a line. The film says pay-per-use AI is a last resort with a hard limit of $5 a day, so it could add up to about $150 a month.</dd></div>
          <div><dt>Hours that produce nothing</dt><dd>On 29 June 2026 one faulty change stopped the agents from closing any task, and nobody noticed for days. Every machine still reported healthy. The bill for those days was the same.</dd></div>
          <div><dt>Skill</dt><dd>The film&rsquo;s own description says it compares the cost of filling similar roles. It does not claim that an agent can do everything a senior person can.</dd></div>
          <div><dt>Income</dt><dd>In July 2026 the film could not yet name a product that earned money. A small bill is not a profit.</dd></div>
        </dl>
      </section>

      <section aria-labelledby="since">
        <h2 id="since">What changed since</h2>
        <p>
          On 11 October 2026 the lab closed two of its four cloud servers, as told in <Link href="/story">the story</Link>. Prices
          and subscriptions may have changed too. No newer total has been published, so read {dollars(AI_MONTHLY)} as July&rsquo;s bill, not today&rsquo;s.
        </p>
      </section>

      <section aria-labelledby="source">
        <h2 id="source">Where the numbers come from</h2>
        <p>
          The prices, salaries, hours and the {percent(AGENT_HOUR_VALUE)} are stated in the film. The bill, the payroll and the hours were
          calculated again for this page and match it. The invoices behind the prices are not published.
        </p>
        <p>
          The film also gives two other comparisons. Payroll alone is {Math.round(PAYROLL_MONTHLY / AI_MONTHLY)} times the agents&rsquo;
          bill. With office costs and the {percent(AGENT_HOUR_VALUE)} discount, an hour of work costs {Math.round(PEOPLE_HOUR_COST / agentHourCost(AGENT_HOUR_VALUE))} times as much from people.
        </p>
        <p><Link className="article-film" href={film}>Watch the film, 23 minutes</Link></p>
      </section>
    </article>
  );
}
