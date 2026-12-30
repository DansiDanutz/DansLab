import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page, Route } from "@playwright/test";

import { TASKS_BUCKET, TASKS_URL } from "../../src/lib/tasks/config";
import { expect, test, violationsOf } from "./fixtures";

// The private page, signed in with a made-up account against a stand-in for Supabase.
// Nothing here reaches the real project: every request to it is answered below.
const FILM = readFileSync(join(__dirname, "assets/film.webm"));
const ID = "11111111-1111-4111-8111-111111111111";
const OTHER_ID = "22222222-2222-4222-8222-222222222222";
const YEAR_SECONDS = 31_536_000;

const tasks = [
  {
    id: ID, source: "claude", kind: "video", title: "Film de probă", request: "Fă un film scurt.", status: "done", result: "Filmul e gata.",
    skill_name: "montaj", skill_is_new: true, opened_at: "2026-11-25T08:00:00Z", updated_at: "2026-11-25T08:10:00Z", finished_at: "2026-11-25T08:10:00Z",
    files: [
      { kind: "video", name: "film.webm", path: `${ID}/film.webm`, type: "video/webm", size: FILM.length },
      { kind: "file", name: "note.txt", path: `${ID}/note.txt`, type: "text/plain", size: 5 },
    ],
  },
  { id: OTHER_ID, source: "semeos", kind: "other", title: "Încă în lucru", request: "", status: "working", result: "", files: [], opened_at: "2026-11-25T07:00:00Z", updated_at: "2026-11-25T07:00:00Z" },
];
const events = [{ id: 1, at: "2026-11-25T08:00:00Z", status: "open", who: "Claude", text: "Am început." }];

const base64url = (value: object): string => Buffer.from(JSON.stringify(value)).toString("base64url");

/** Answers like the project would, for one account that may or may not read the tasks. */
async function answer(route: Route, mayRead: boolean): Promise<void> {
  const { pathname, searchParams } = new URL(route.request().url());
  const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  const json = (body: unknown) => route.fulfill({ headers, json: body });

  if (pathname.endsWith("/rpc/dl_tasks_can_read")) return json(mayRead);
  if (pathname.endsWith("/dl_task_events")) return json(events);
  if (pathname.endsWith("/dl_tasks")) return json(searchParams.has("id") ? [] : tasks.slice(Number(searchParams.get("offset") ?? 0)));
  if (pathname.startsWith(`/storage/v1/object/sign/${TASKS_BUCKET}/`)) {
    if (route.request().method() === "POST") return json({ signedURL: `${pathname.replace("/storage/v1", "")}?token=test` });
    if (pathname.endsWith(".webm")) return route.fulfill({ headers, contentType: "video/webm", body: FILM });
    return route.fulfill({ headers: { ...headers, "content-disposition": 'attachment; filename="note.txt"' }, contentType: "text/plain", body: "hello" });
  }
  return route.fulfill({ headers, status: 204, body: "" });
}

async function openSignedIn(page: Page, path: string, mayRead = true): Promise<void> {
  const expiresAt = Math.floor(Date.now() / 1000) + YEAR_SECONDS;
  const user = { id: "33333333-3333-4333-8333-333333333333", aud: "authenticated", role: "authenticated", email: "reader@example.com", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
  const accessToken = [base64url({ alg: "HS256", typ: "JWT" }), base64url({ sub: user.id, exp: expiresAt }), "made-up"].join(".");
  const session = { access_token: accessToken, refresh_token: "made-up", token_type: "bearer", expires_in: YEAR_SECONDS, expires_at: expiresAt, user };
  await page.addInitScript((value) => window.localStorage.setItem("danslab-tasks", value), JSON.stringify(session));
  await page.route(`${TASKS_URL}/**`, (route) => answer(route, mayRead));
  await page.goto(path);
}

test("a reader sees the tasks, filters them and opens one with its film and history", async ({ page }) => {
  await openSignedIn(page, "/tasks");
  await expect(page.getByRole("link", { name: "Film de probă" })).toBeVisible();
  await expect(page.locator('[lang="ro"] .tk-page'), "the page is in Romanian").toBeVisible();
  expect(await violationsOf(page), "the list").toEqual([]);

  await page.getByRole("button", { name: "În lucru", exact: true }).click();
  await expect(page.getByRole("link", { name: "Film de probă" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Încă în lucru" })).toBeVisible();
  await page.getByRole("button", { name: "Toate", exact: true }).click();

  await page.getByRole("link", { name: "Film de probă" }).click();
  await expect(page).toHaveURL(new RegExp(`/tasks\\?t=${ID}$`));
  await expect(page.getByRole("heading", { name: "Film de probă" })).toBeFocused();
  await expect(page.getByText("Am început.")).toBeVisible();
  expect(await violationsOf(page), "the open task").toEqual([]);

  await page.getByRole("button", { name: "Pornește videoul" }).click();
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.played.length)).toBeGreaterThan(0);

  await page.goBack();
  await expect(page.getByRole("link", { name: "Film de probă" })).toBeVisible();
});

test("a task's file downloads", async ({ page }) => {
  await openSignedIn(page, `/tasks?t=${ID}`);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /note\.txt/ }).click();
  expect((await download).suggestedFilename()).toBe("note.txt");
});

test("a link to a task that does not exist says so above the list", async ({ page }) => {
  await openSignedIn(page, "/tasks?t=44444444-4444-4444-8444-444444444444");
  await expect(page.getByText("Taskul din link nu există")).toBeVisible();
  await expect(page.getByRole("link", { name: "Film de probă" })).toBeVisible();
});

test("an account that is not let in sees no tasks", async ({ page }) => {
  await openSignedIn(page, "/tasks", false);
  await expect(page.getByRole("alert").filter({ hasText: "reader@example.com" })).toContainText("nu are acces aici");
  await expect(page.locator(".tk-card")).toHaveCount(0);
});

test("a database that never answers ends in a notice, not in endless loading", async ({ page }) => {
  await openSignedIn(page, "/tasks");
  await expect(page.getByRole("link", { name: "Film de probă" })).toBeVisible();

  // The next request hangs: nobody ever answers it.
  await page.route(`${TASKS_URL}/**`, () => {});
  await page.reload();
  await expect(page.getByText("Nu pot citi taskurile acum.")).toBeVisible({ timeout: 20_000 });
});
