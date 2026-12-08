import Link from "next/link";
import { SectionLabel } from "@/components/danslab/atoms";
import { SKOOL_URL } from "@/lib/videos";

export const SKOOL_SECTION_NUMBER = 5;
const SKOOL_SECTION_TITLE = "AIFORALL // THE COMMUNITY";
export const FIRST_LESSON = "AI Is Here to Stay: Then and Now";

type ValuePoint = { key: string; title: string; body: string };

// Only what is true today: free, built around the films, and the first lesson's real title.
export const SKOOL_POINTS: readonly ValuePoint[] = [
  { key: "free", title: "Free to join", body: "No fee to get in. Join on Skool and start learning." },
  {
    key: "films",
    title: "Learn alongside the films",
    body: "Watch a Dan's Lab episode, then talk it through with people building with AI too.",
  },
  { key: "lesson", title: "Start with lesson one", body: `The first lesson waiting for you: “${FIRST_LESSON}”.` },
];

// Presentational AiForAll invite; JoinSkool wraps it with the stylesheet.
export function SkoolInvite({ n = SKOOL_SECTION_NUMBER }: { n?: number }) {
  return (
    <section className="skool" aria-labelledby="skool-title">
      <SectionLabel n={n} title={SKOOL_SECTION_TITLE} />
      <div className="skool-card">
        <span className="skool-glow" aria-hidden="true" />
        <div className="skool-main">
          <p className="skool-eyebrow">
            <span className="skool-pill">FREE</span> AiForAll on Skool
          </p>
          <h2 id="skool-title" className="skool-title">
            Love AI? Come <em>build something</em> of your own.
          </h2>
          <p className="skool-lede">
            AiForAll is the lab&apos;s free Skool community for people who love AI and want to build something of
            their own.
          </p>
          <div className="skool-actions">
            <a className="skool-cta" href={SKOOL_URL} target="_blank" rel="noopener noreferrer">
              Join AiForAll — free <span className="skool-cta-arrow" aria-hidden="true">→</span>
            </a>
            <Link className="dl-btn-ghost" href="/videos">
              Watch the films →
            </Link>
          </div>
        </div>
        <ol className="skool-points">
          {SKOOL_POINTS.map((point, i) => (
            <li key={point.key} className="skool-point">
              <span className="skool-point-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <strong>{point.title}</strong>
                <span className="skool-point-body">{point.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
