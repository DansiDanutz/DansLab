import Image from "next/image";
import Link from "next/link";
import { SectionLabel } from "@/components/danslab/atoms";
import { CONTACT_EMAIL, TOPICS, WHATSAPP_URL, topicHref } from "@/lib/contact";

/** The home page's last word: who to write to, and one press to start. */
export function ContactBand() {
  return (
    <section className="home-section" aria-labelledby="contact-title">
      <SectionLabel n={6} title="CONTACT // DAN @ DANSLAB" />
      <div className="home-contact">
      <Image src="/avatars/dan.jpg" alt="" width={1024} height={1024} sizes="(max-width: 720px) 120px, 340px" />
      <div>
        <h2 className="dl-h2" id="contact-title">Want something built, or want in?</h2>
        <p>Pick a reason and write to Dan directly. There is no sales team in between.</p>
        <ul className="home-topics">
          {TOPICS.map((topic) => (
            <li key={topic.id}><Link href={topicHref(topic.id)}>{topic.label}</Link></li>
          ))}
        </ul>
        <p className="home-direct">
          Or go direct: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or{" "}
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </p>
      </div>
      </div>
    </section>
  );
}
