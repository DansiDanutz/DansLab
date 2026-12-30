// Everything the contact page sends. There is no form backend: the message opens in the
// visitor's own mail or WhatsApp, so these links are the whole delivery path.
import { SITE_URL } from "./site";

export const CONTACT_EMAIL = "semebitcoin@gmail.com";
export const WHATSAPP_NUMBER = "40744602272"; // international format, digits only
export const WHATSAPP_DISPLAY = "+40 744 602 272";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

export const TOPICS = [
  {
    id: "consulting",
    label: "Hire the lab",
    subject: "Project inquiry",
    template: "Hi Dan,\n\nWe'd like to hire DansLab for a project.\n\nScope:\n\nBudget range:\n\nIdeal timeline:\n",
  },
  {
    id: "partnership",
    label: "Partnership",
    subject: "Partnership inquiry",
    template: "Hi Dan,\n\nWe'd like to explore a partnership with DansLab.\n\nWhat we do:\n\nWhat we're proposing:\n\nIdeal timeline:\n",
  },
  {
    id: "investor",
    label: "Investment",
    subject: "Investor inquiry",
    template: "Hi Dan,\n\nWe're interested in learning more about DansLab.\n\nFund or firm:\nStage focus:\nTypical check size:\nUseful next step (intro call, product walkthrough):\n",
  },
  {
    id: "press",
    label: "Press",
    subject: "Press inquiry",
    template: "Hi Dan,\n\nI'm reporting on:\n\nWhat I need (background, quote, interview, screenshots):\n\nOutlet:\nDeadline:\n",
  },
  { id: "other", label: "Something else", subject: "General inquiry", template: "Hi Dan,\n\n" },
] as const;

export type Topic = (typeof TOPICS)[number];
export type TopicId = Topic["id"];

export const topicHref = (id: TopicId): string => `/contact?topic=${id}`;

/** The topic a link asked for, or the first one when it is missing or unknown. */
export function topicFrom(value: string | null | undefined): Topic {
  return TOPICS.find((topic) => topic.id === value) ?? TOPICS[0];
}

export type Draft = Readonly<{ topic: Topic; name: string; company: string; message: string }>;
export type Message = Readonly<{ subject: string; body: string }>;

export function composeMessage({ topic, name, company, message }: Draft): Message {
  const signature = [
    name.trim() && `Name: ${name.trim()}`,
    company.trim() && `Company: ${company.trim()}`,
    `Sent from ${SITE_URL}/contact`,
  ].filter(Boolean);
  return {
    subject: ["DansLab", topic.subject, company.trim()].filter(Boolean).join(" · "),
    body: `${message.trim()}\n\n--\n${signature.join("\n")}`,
  };
}

// encodeURIComponent throws on half an emoji, which would take the whole page down.
const encode = (text: string): string => encodeURIComponent(text.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "\uFFFD"));

/** RFC 6068 asks for CRLF line breaks; some desktop mail apps drop bare ones. */
export function mailtoHref({ subject, body }: Message): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encode(subject)}&body=${encode(body.replace(/\r?\n/g, "\r\n"))}`;
}

export function gmailHref({ subject, body }: Message): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encode(CONTACT_EMAIL)}&su=${encode(subject)}&body=${encode(body)}`;
}

export function whatsappHref({ subject, body }: Message): string {
  return `${WHATSAPP_URL}?text=${encode(`*${subject}*\n\n${body}`)}`;
}

/** For the clipboard, where nothing carries the subject separately. */
export const plainText = ({ subject, body }: Message): string => `${subject}\n\n${body}`;

// Windows hands a mailto: link of at most about 2,000 characters to the mail app.
const SAFE_MAILTO_LENGTH = 2000;
export const isLongForMailto = (message: Message): boolean => mailtoHref(message).length > SAFE_MAILTO_LENGTH;
