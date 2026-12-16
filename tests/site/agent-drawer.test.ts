import "./helpers/stub-css";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { AgentCard } from "../../src/app/ecosystem/components";
import { ALL_AGENTS, CONNECTIONS, connectionsOf } from "../../src/app/ecosystem/data";
import { AgentGrid } from "../../src/components/danslab/AgentGrid";
import { Drawer } from "../../src/components/danslab/Drawer";
import { AGENTS, type Agent } from "../../src/lib/danslab-data";

const agent = (id: string): Agent => {
  const found = AGENTS.find((a) => a.id === id);
  assert.ok(found, `no agent ${id}`);
  return found;
};
const render = (a: Agent): string => renderToStaticMarkup(createElement(Drawer, { agent: a, onClose: () => {} }));

test("connections are listed from both directions, with the other side's name", () => {
  const finance = connectionsOf("finance");
  assert.ok(finance.some(({ name, label }) => name === "Doctor" && label === "Spend + revenue"));
  const doctor = connectionsOf("doctor");
  assert.ok(doctor.some(({ name, label }) => name === "Finance" && label === "Spend + revenue"), "the receiving side lists it too");
  for (const a of AGENTS) assert.ok(connectionsOf(a.id).length > 0, `${a.name} is connected to nobody`);
});

test("an agent's drawer shows its own connections, not the same list for everyone", () => {
  const html = render(agent("doctor"));
  for (const { name } of connectionsOf("doctor")) assert.ok(html.includes(name), name);
  assert.notEqual(render(agent("doctor")).split("<ul")[1], render(agent("vector")).split("<ul")[1]);
});

test("the drawer makes no claims about recent activity and has no buttons that do nothing", () => {
  for (const a of AGENTS) {
    const html = render(a);
    assert.doesNotMatch(html, /last 30m|agent console|DM via Telegram/i, a.name);
    assert.equal(html.match(/<button/g)?.length, 1, "only the close button");
    assert.match(html, /<a[^>]*href="\/ecosystem"/);
  }
});

test("the drawer is a dialog named after the agent, and a project on the site is a real link", () => {
  const html = render(agent("dexter"));
  const [, titleId] = /<dialog[^>]*aria-labelledby="([^"]+)"/.exec(html) ?? [];
  assert.ok(titleId, "the dialog has no name");
  assert.ok(html.includes(`id="${titleId}"`));
  assert.match(html, /<a[^>]*href="https:\/\/nervix\.ai"/);
});

test("no agent is shown doing paper trading, which the lab retired in October 2026", () => {
  const shown = [...AGENTS.map((a) => `${a.role} ${a.desc}`), ...CONNECTIONS.map((c) => c.label ?? "")];
  assert.deepEqual(shown.filter((text) => /paper[- ]trad/i.test(text)), []);
});

test("no agent is shown as online, busy or thinking, because nothing on the site measures that", () => {
  const claim = />(online|busy|trading|thinking|idle|off)</i;
  const grid = renderToStaticMarkup(createElement(AgentGrid, { onOpen: () => {} }));
  assert.doesNotMatch(grid, /dl-pulse/, "a pulsing dot reads as live");
  for (const a of AGENTS) assert.doesNotMatch(render(a), claim, a.name);
  for (const { id, name } of ALL_AGENTS) {
    const card = renderToStaticMarkup(createElement(AgentCard, { id, onClose: () => {} }));
    assert.doesNotMatch(card, claim, name);
  }
  assert.deepEqual(ALL_AGENTS.filter((a) => "status" in a).map((a) => a.name), []);
});

test("the drawer says whether an agent is a main or a support agent", () => {
  assert.match(render(agent("dexter")), />MAIN AGENT</);
  assert.match(render(agent("doctor")), />SUPPORT AGENT</);
});
