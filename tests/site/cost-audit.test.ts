import "./helpers/stub-css";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import CostAuditPage from "../../src/app/ai-agent-costs/page";
import {
  AGENT_HOURS, AGENT_HOUR_VALUE, AI_BILL, AI_MONTHLY, COST_AUDIT_FILM_ID, PAYROLL_MONTHLY, PEOPLE_HOURS, PEOPLE_HOUR_COST, PEOPLE_MONTHLY,
  SEATS, agentHourCost, groupTotal,
} from "../../src/lib/cost-audit";
import { VIDEOS } from "../../src/lib/videos";

const near = (actual: number, stated: number, slack: number, what: string) =>
  assert.ok(Math.abs(actual - stated) <= slack, `${what}: calculated ${actual}, the film says ${stated}`);

test("the lines add up to the totals stated in the film", () => {
  assert.equal(AI_MONTHLY, 1242);
  assert.deepEqual(AI_BILL.map(groupTotal), [415, 650, 177]);
  assert.equal(SEATS.length, 8);
  near(PAYROLL_MONTHLY, 109_958, 0.5, "payroll");
  near(PEOPLE_MONTHLY, 120_700, 10, "people, with office costs");
  near(PEOPLE_HOURS, 1221, 0.5, "working hours of eight people");
  assert.equal(AGENT_HOURS, 5760);
  near(PEOPLE_HOUR_COST, 98.83, 0.01, "an hour of a person's work");
  near(PEOPLE_HOUR_COST / agentHourCost(AGENT_HOUR_VALUE), 183, 0.5, "the ratio");
});

test("the article quotes the film it is based on, its date and what it leaves out", () => {
  const film = VIDEOS.find(({ id }) => id === COST_AUDIT_FILM_ID);
  assert.ok(film);
  const html = renderToStaticMarkup(createElement(CostAuditPage));
  assert.ok(html.includes(film.title));
  assert.ok(html.includes(`dateTime="${film.published.slice(0, 10)}"`));
  assert.match(html, /What the comparison leaves out/);
  assert.match(html, /names no source or country/);
});

test("the article names no server, address or port", () => {
  const html = renderToStaticMarkup(createElement(CostAuditPage));
  assert.doesNotMatch(html, /droplet|frankfurt|digitalocean|\bport\b|backup/i);
});
