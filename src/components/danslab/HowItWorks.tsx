import Link from "next/link";
import { AGENTS } from "@/lib/danslab-data";
import { AgentGrid } from "./AgentGrid";
import { SectionLabel } from "./atoms";

// The fleet's fixed schedule, as told on /story and on the agents' own cards.
const DAY = [
  { time: "06:30", title: "Hermes plans", body: "The day is cut into small issues, none longer than two hours." },
  { time: "07:00", title: "Dan decides", body: "A one-page brief arrives on Telegram with the one decision that needs a human." },
  { time: "All day", title: "Agents build", body: "They write the code, test it and ship it. A watchdog checks the fleet every 15 minutes." },
  { time: "22:00", title: "David checks", body: "An issue closes only with evidence attached. Anything else goes back." },
] as const;

export function HowItWorks() {
  return (
    <section className="home-section" aria-labelledby="how-title">
      <SectionLabel n={3} title={`THE CREW // ${AGENTS.length} AGENTS`} />
      <div className="home-head">
        <h2 className="dl-h2" id="how-title">How much real software can one person ship if the rest of the team is AI?</h2>
        <p>That is the question the lab exists to answer. This is how a day runs. <Link href="/story">Read the story</Link></p>
      </div>
      <ol className="home-day">
        {DAY.map((step) => (
          <li key={step.time}>
            <span className="home-day-time">{step.time}</span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <div className="home-subhead">
        <h3>Meet the {AGENTS.length} agents</h3>
        <Link href="/ecosystem">See how they connect</Link>
      </div>
      <AgentGrid />
    </section>
  );
}
