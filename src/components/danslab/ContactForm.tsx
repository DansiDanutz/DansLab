"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  CONTACT_EMAIL,
  TOPICS,
  composeMessage,
  gmailHref,
  isLongForMailto,
  mailtoHref,
  plainText,
  topicFrom,
  whatsappHref,
  type Topic,
} from "@/lib/contact";

type OnTopic = (asked: string | null, arriving: boolean) => void;

// Only the browser knows the topic in the address. This part waits for it alone, so that the form
// itself is never swapped for another one while somebody is typing in it.
function TopicFromUrl({ onTopic }: Readonly<{ onTopic: OnTopic }>) {
  const asked = useSearchParams().get("topic");
  const arrived = useRef(false);
  useEffect(() => {
    onTopic(asked, !arrived.current);
    arrived.current = true;
  }, [asked, onTopic]);
  return null;
}

const messageOnThePage = (): string | null =>
  typeof document === "undefined" ? null : (document.querySelector<HTMLTextAreaElement>("#c-message")?.value ?? null);

type CopyState = "idle" | "copied" | "failed";

export function ContactForm() {
  const [topic, setTopic] = useState<Topic>(TOPICS[0]);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  // The message follows the topic's template until the visitor edits it. After that their words stay.
  const [draft, setDraft] = useState<string | null>(null);
  const [copy, setCopy] = useState<CopyState>("idle");
  const nameRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // What the visitor typed before the scripts loaded is in the fields, but not in the state yet.
  // React puts the outline back into the message when it takes over, so that one is read before.
  const [early] = useState(messageOnThePage);
  useEffect(() => {
    setName(nameRef.current?.value ?? "");
    setCompany(companyRef.current?.value ?? "");
    if (early !== null && early !== TOPICS[0].template) setDraft(early);
  }, [early]);

  const onTopic = useCallback<OnTopic>((asked, arriving) => {
    setTopic(topicFrom(asked));
    if (arriving) return;
    // A new topic in the address starts the form over.
    setName("");
    setCompany("");
    setDraft(null);
    setCopy("idle");
  }, []);

  const text = draft ?? topic.template;
  const message = composeMessage({ topic, name, company, message: text });

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(plainText(message));
      setCopy("copied");
    } catch {
      messageRef.current?.select();
      setCopy("failed");
    }
  };

  return (
    <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
      <Suspense fallback={null}><TopicFromUrl onTopic={onTopic} /></Suspense>
      <div className="contact-field">
        <span className="contact-label" id="c-topic">What is this about?</span>
        <div className="contact-topics" role="group" aria-labelledby="c-topic">
          {TOPICS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={topic.id === option.id}
              className={`contact-intent ${topic.id === option.id ? "is-active" : ""}`}
              onClick={() => { setTopic(option); setCopy("idle"); }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="contact-input-row">
        <div className="contact-field">
          <label className="contact-label" htmlFor="c-name">Your name</label>
          <input id="c-name" ref={nameRef} className="contact-input" value={name} onChange={(e) => { setName(e.target.value); setCopy("idle"); }} autoComplete="name" />
        </div>
        <div className="contact-field">
          <label className="contact-label" htmlFor="c-company">Company or outlet <span>(optional)</span></label>
          <input id="c-company" ref={companyRef} className="contact-input" value={company} onChange={(e) => { setCompany(e.target.value); setCopy("idle"); }} autoComplete="organization" />
        </div>
      </div>

      <div className="contact-field">
        <label className="contact-label" htmlFor="c-message">Message</label>
        <textarea
          id="c-message"
          ref={messageRef}
          className="contact-textarea"
          value={text}
          onChange={(e) => { setDraft(e.target.value); setCopy("idle"); }}
          rows={11}
        />
        {draft !== null && draft !== topic.template ? (
          <button type="button" className="contact-reset" onClick={() => { setDraft(null); setCopy("idle"); }}>
            Replace with the “{topic.label}” outline
          </button>
        ) : null}
      </div>

      <div className="contact-actions">
        <a href={mailtoHref(message)} className="contact-send contact-send-email">Open in my email app</a>
        <a href={whatsappHref(message)} target="_blank" rel="noreferrer noopener" className="contact-send contact-send-whatsapp">Open in WhatsApp</a>
      </div>
      {isLongForMailto(message) ? (
        <p className="contact-hint">This is a long message and some email apps cut it off. Gmail or “Copy the message” is safer.</p>
      ) : null}
      <p className="contact-fallback">
        Email app did not open?{" "}
        <a href={gmailHref(message)} target="_blank" rel="noreferrer noopener">Write it in Gmail</a> or{" "}
        <button type="button" onClick={copyMessage}>copy the message</button> and send it to {CONTACT_EMAIL}.
      </p>
      <p className="contact-copied" role="status">
        {copy === "copied" ? `Copied. Paste it into an email to ${CONTACT_EMAIL}.` : null}
        {copy === "failed" ? "Your browser blocked copying. The message is selected, so copy it by hand." : null}
      </p>
      <p className="contact-disclaimer">
        Nothing is sent until you press send in your own app. This site stores nothing you type here.
      </p>
    </form>
  );
}
