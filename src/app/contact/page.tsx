import { Suspense } from "react";
import { SectionLabel } from "@/components/danslab/atoms";
import { ClujClock } from "@/components/danslab/ClujClock";
import { ContactForm, ContactFormFromUrl } from "@/components/danslab/ContactForm";
import { YOUTUBE_CHANNEL_URL } from "@/lib/danslab-data";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/lib/contact";
import { pageMetadata } from "@/lib/page-metadata";
import { SKOOL_URL } from "@/lib/videos";
import "@/styles/contact.css";

export const metadata = pageMetadata({
  path: "/contact",
  title: "Contact Dan Semenescu",
  description:
    "Hire the lab, propose a partnership, invest or ask a press question. Your message goes to Dan by email or WhatsApp.",
});

const ELSEWHERE = [
  { label: "GitHub", href: "https://github.com/DansiDanutz" },
  { label: "X", href: "https://x.com/dansemenescu" },
  { label: "YouTube", href: YOUTUBE_CHANNEL_URL },
  { label: "AiForAll on Skool", href: SKOOL_URL },
  { label: "Dan's own site", href: "https://dansemenescu.vercel.app" },
] as const;

export default function ContactPage() {
  return (
    <div className="contact-page">
      <header className="contact-hero">
        <SectionLabel n={6} title="CONTACT // DAN @ DANSLAB" />
        <h1>Write to <em>Dan</em>. You get an answer within 24 hours.</h1>
        <p>Pick a reason, fill in the note and send it from your own email or WhatsApp.</p>
      </header>

      <div className="contact-grid">
        {/* The page stays static; the topic in the address is read in the browser. */}
        <Suspense fallback={<ContactForm />}>
          <ContactFormFromUrl />
        </Suspense>

        <aside className="contact-side">
          <section>
            <h2>Go direct</h2>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer noopener">WhatsApp {WHATSAPP_DISPLAY}</a>
          </section>
          <section>
            <h2>Where Dan is</h2>
            <ClujClock />
          </section>
          <section>
            <h2>Elsewhere</h2>
            {ELSEWHERE.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer noopener">{label}</a>
            ))}
          </section>
        </aside>
      </div>
    </div>
  );
}
