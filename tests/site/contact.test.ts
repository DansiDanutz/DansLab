import "./helpers/stub-css";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { ContactBand } from "../../src/components/danslab/ContactBand";
import { ContactForm } from "../../src/components/danslab/ContactForm";
import {
  CONTACT_EMAIL, TOPICS, WHATSAPP_DISPLAY, WHATSAPP_NUMBER,
  composeMessage, gmailHref, isLongForMailto, mailtoHref, plainText, topicFrom, topicHref, whatsappHref,
} from "../../src/lib/contact";

const TRICKY = "Bună & welcome? 100% #1 + „ghilimele”\nline two 🚀";
const draft = { topic: TOPICS[0], name: " Ana Pop ", company: "Pop & Co", message: TRICKY };
const message = composeMessage(draft);

test("the message carries the topic, the words and who is writing", () => {
  assert.equal(message.subject, "DansLab · Project inquiry · Pop & Co");
  assert.equal(message.body, `${TRICKY}\n\n--\nName: Ana Pop\nCompany: Pop & Co\nSent from https://danslab.vercel.app/contact`);
});

test("fields left empty leave no empty lines behind", () => {
  const { subject, body } = composeMessage({ ...draft, name: "", company: "  " });
  assert.equal(subject, "DansLab · Project inquiry");
  assert.doesNotMatch(body, /Name:|Company:|undefined|null/);
});

test("every link reaches Dan's own address with the whole text intact", () => {
  const mail = new URL(mailtoHref(message));
  assert.equal(mail.protocol + mail.pathname, `mailto:${CONTACT_EMAIL}`);
  assert.equal(mail.searchParams.get("subject"), message.subject);
  assert.equal(mail.searchParams.get("body"), message.body.replace(/\n/g, "\r\n"), "RFC 6068 line breaks");

  const gmail = new URL(gmailHref(message));
  assert.equal(gmail.origin, "https://mail.google.com");
  assert.deepEqual(["to", "su", "body"].map((key) => gmail.searchParams.get(key)), [CONTACT_EMAIL, message.subject, message.body]);

  const whatsapp = new URL(whatsappHref(message));
  assert.equal(whatsapp.origin + whatsapp.pathname, `https://wa.me/${WHATSAPP_NUMBER}`);
  assert.equal(whatsapp.searchParams.get("text"), `*${message.subject}*\n\n${message.body}`);
});

test("a plus sign and a space survive mail apps that do not decode +", () => {
  assert.doesNotMatch(mailtoHref(message).split("?")[1], /\+/);
});

test("half an emoji does not crash the page", () => {
  assert.doesNotThrow(() => mailtoHref(composeMessage({ ...draft, message: "cut \uD83D off" })));
});

test("the visitor is warned before a mail app would cut the message", () => {
  assert.equal(isLongForMailto(message), false);
  assert.equal(isLongForMailto(composeMessage({ ...draft, message: "a word ".repeat(400) })), true);
  for (const topic of TOPICS) assert.equal(isLongForMailto(composeMessage({ ...draft, topic, message: topic.template })), false, topic.id);
});

test("the number shown is the number that is dialled", () => {
  assert.equal(WHATSAPP_DISPLAY.replace(/\D/g, ""), WHATSAPP_NUMBER);
});

test("a topic link opens on that topic, and an unknown one on the first", () => {
  for (const topic of TOPICS) {
    assert.equal(topicFrom(new URL(topicHref(topic.id), "https://x.test").searchParams.get("topic")), topic);
  }
  for (const unknown of [null, undefined, "", "nope"]) assert.equal(topicFrom(unknown), TOPICS[0]);
});

test("the home page offers every topic and both direct channels", () => {
  const html = renderToStaticMarkup(createElement(ContactBand));
  for (const { id } of TOPICS) assert.ok(html.includes(`href="/contact?topic=${id}"`), id);
  assert.ok(html.includes(`mailto:${CONTACT_EMAIL}`));
  assert.ok(html.includes(`https://wa.me/${WHATSAPP_NUMBER}`));
});

test("the form has working links before any script runs", () => {
  const html = renderToStaticMarkup(createElement(ContactForm));
  assert.match(html, new RegExp(`href="mailto:${CONTACT_EMAIL}\\?subject=`));
  assert.match(html, /href="https:\/\/wa\.me\/\d+\?text=/);
  assert.equal(plainText(message), `${message.subject}\n\n${message.body}`);
});
