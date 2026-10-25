import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import request from "supertest";
import { pathToFileURL } from "node:url";
import { copyV15Runtime } from "../helpers/v15-runtime.js";
import {
  begin as beginAPI,
  finish as finishAPI,
} from "../helpers/review-fixtures.js";
import { resolve } from "node:path";
import { examCourses } from "../../server/catalog.js";
const shots = process.env.E2E_SHOTS || "qa/v7/screenshots",
  clockFile = resolve("tests/.tmp/review-clock-v7.json");
function clock(iso) {
  const next = clockFile + ".next";
  writeFileSync(next, JSON.stringify({ nowMs: Date.parse(iso) }));
  renameSync(next, clockFile);
}
async function shot(page, name) {
  mkdirSync(shots, { recursive: true });
  if (page.viewportSize().width <= 400) {
    const card = page.locator("[data-review-lesson]").first();
    await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(card).toBeInViewport({ ratio: 1 });
    const button = card.getByRole("button");
    if (await button.count()) {
      expect(
        await button.evaluate((el) => {
          const r = el.getBoundingClientRect(),
            top = document.elementFromPoint(
              r.x + r.width / 2,
              r.y + r.height / 2,
            );
          return top === el || el.contains(top);
        }),
        "Recommendation button must not be covered by sticky navigation",
      ).toBe(true);
    }
  }
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: false });
}
async function register(page) {
  const r = await page.request.post("/api/auth/register", {
    data: {
      name: "Review Explorer",
      email: `review-ui-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    },
  });
  expect(r.status()).toBe(201);
  await page.goto("/#/courses");
  await expect(
    page.getByRole("heading", { name: "Pilih tujuan belajarmu", exact: true }),
  ).toBeVisible();
  return {
    cookie: r.headers()["set-cookie"].split(";")[0],
    user: (await r.json()).user,
  };
}
async function select(page, course, touch) {
  const el = page.getByRole("button", {
    name: `Belajar ${course.name}`,
    exact: true,
  });
  await (touch ? el.tap() : el.click());
  await expect(
    page.getByRole("heading", { name: course.units[0].title, exact: true }),
  ).toBeVisible();
}
async function dash(page) {
  const r = await page.request.get("/api/dashboard");
  expect(r.status()).toBe(200);
  return r.json();
}
async function finishUI(
  page,
  lesson,
  { wrongFirst = false, touch = false } = {},
) {
  await expect(page).toHaveURL(/\/session\//);
  const id = page.url().split("/session/")[1],
    activate = (el) => (touch ? el.tap() : el.click());
  let wrongDone = false;
  for (let i = 0; i < lesson.questions.length + 4; i++) {
    const r = await page.request.get(`/api/attempts/${id}`);
    expect(r.status()).toBe(200);
    const state = await r.json();
    if (state.completed) break;
    const q = lesson.questions.find((q) => q.id === state.question.id),
      bad = wrongFirst && !wrongDone;
    expect(q).toBeTruthy();
    await expect(
      page.getByRole("heading", { name: q.prompt, exact: true }),
    ).toBeVisible();
    if (q.kind === "choice")
      await activate(
        page.getByRole("button", {
          name: bad
            ? q.options.find((o) => !q.accepted.includes(o))
            : q.accepted[0],
          exact: true,
        }),
      );
    else if (q.kind === "text")
      await page
        .getByRole("textbox", { name: /^Jawabanmu(?:\s|$)/ })
        .fill(bad ? "wrong" : q.accepted[0]);
    else if (q.kind === "arrange")
      for (const token of bad
        ? [...q.tokens].reverse()
        : q.accepted[0].split(/\s+/))
        await activate(
          page
            .locator(".word-bank")
            .getByRole("button", { name: token, exact: true })
            .first(),
        );
    else throw new Error("Unexpected review fixture kind " + q.kind);
    const pending = page.waitForResponse(
      (r) =>
        r.request().method() === "POST" &&
        r.url().endsWith(`/attempts/${id}/answer`),
    );
    await activate(page.getByRole("button", { name: "PERIKSA", exact: true }));
    const response = await pending;
    expect(response.status()).toBe(200);
    const receipt = await response.json();
    expect(receipt.correct).toBe(!bad);
    await expect(page.getByTestId("feedback")).toContainText(
      bad ? "Belum tepat" : "Tepat sekali!",
    );
    if (bad) wrongDone = true;
    await activate(page.getByRole("button", { name: "LANJUT", exact: true }));
  }
  await expect(
    page.getByRole("heading", { name: "Pelajaran tuntas!", exact: true }),
  ).toBeVisible();
  if (wrongFirst) expect(wrongDone).toBe(true);
  await activate(
    page.getByRole("button", { name: "KEMBALI KE JALUR", exact: true }),
  );
  await expect(
    page.getByRole("link", { name: "Latihan", exact: true }),
  ).toBeVisible();
}
async function practice(page, touch = false) {
  const link = page.getByRole("link", { name: "Latihan", exact: true });
  await (touch ? link.tap() : link.click());
  await expect(
    page.getByRole("heading", { name: "Ulangi. Pahami. Kuasai.", exact: true }),
  ).toBeVisible();
}
async function readable(page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const rows = await page.locator("[data-review-lesson]").evaluateAll((nodes) =>
    nodes.map((el) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      const b = el.getBoundingClientRect();
      return (
        [...r.getClientRects()].every(
          (x) => x.left >= b.left - 1 && x.right <= b.right + 1,
        ) && el.scrollHeight <= el.clientHeight + 1
      );
    }),
  );
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every(Boolean)).toBe(true);
}

test("legacy producer completion is labelled untracked until a real current review finishes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const course = examCourses.find((c) => c.id === "itp-level-2"),
    actor = await register(page);
  await select(page, course, false);
  const dir = mkdtempSync(resolve("tests/.tmp/browser-v15-"));
  let old;
  try {
    copyV15Runtime(dir);
    const previous = await import(
        pathToFileURL(resolve(dir, "server/app.js")).href
      ),
      catalog = await import(
        pathToFileURL(resolve(dir, "server/catalog.js")).href
      ),
      l = catalog.examCourses.find((c) => c.id === course.id).lessons[0];
    old = previous.createApp({
      dbPath: resolve("tests/.tmp/e2e-reviews-v7.sqlite"),
      now: () => Date.parse("2026-10-25T03:00:00Z"),
    });
    const a = request.agent(old.app).set("Cookie", actor.cookie);
    await finishAPI(a, await beginAPI(a, l), l);
    expect(
      old.db
        .prepare("SELECT count(*) n FROM lesson_reviews WHERE user_id=?")
        .get(actor.user.id).n,
    ).toBe(0);
    old.close();
    old = null;
    await practice(page);
    await page.reload();
    const d = await dash(page);
    expect(d.review.baselineCount).toBe(1);
    expect(d.review.dueCount).toBe(0);
    await expect(page.getByTestId("review-summary")).toContainText(
      "1 belum dijadwalkan",
    );
    await expect(page.locator("[data-review-lesson]")).toContainText(
      "Mulai jadwal ulasan",
    );
    await expect(page.locator("[data-review-lesson]")).toContainText(
      "belum punya catatan",
    );
    await shot(page, "review-desktop-baseline");
    await page
      .getByRole("button", { name: `Ulas ${l.title}`, exact: true })
      .click();
    await finishUI(page, course.lessons[0]);
    await practice(page);
    const after = await dash(page);
    expect(after.review.baselineCount).toBe(0);
    expect(after.review.upcoming[0].dueDay).toBe("2026-10-26");
    expect(after.user.xp).toBe(20);
  } finally {
    old?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test.beforeEach(async ({ baseURL }) => {
  expect(baseURL).toBe("http://127.0.0.1:4327");
  clock("2026-10-25T03:00:00Z");
});
test("desktop review recommendation recovers mistakes then becomes due without early advancement", async ({
  page,
}) => {
  const course = examCourses.find((c) => c.id === "toeic-lr"),
    l = course.lessons[0],
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await register(page);
  await select(page, course, false);
  await page
    .getByRole("button", { name: `Mulai ${l.title}`, exact: true })
    .click();
  await finishUI(page, l, { wrongFirst: true });
  await practice(page);
  let d = await dash(page);
  expect(d.review.dueCount).toBe(1);
  expect(d.user.hearts).toBe(4);
  const recommended = () =>
    page.getByRole("button", { name: `Ulas ${l.title}`, exact: true });
  await expect(recommended()).toBeVisible();
  await expect(page.getByTestId("review-summary")).toContainText(
    "1 jatuh tempo",
  );
  await expect(page.locator("[data-review-lesson]")).toContainText(
    "1 kesalahan",
  );
  await readable(page);
  await shot(page, "review-desktop-reinforce");
  await page.route(
    `**/api/lessons/${l.id}/start`,
    (r) => r.abort("internetdisconnected"),
    { times: 1 },
  );
  await recommended().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toContainText("Koneksi terputus");
  await recommended().focus();
  await page.keyboard.press("Enter");
  await finishUI(page, l);
  await practice(page);
  d = await dash(page);
  expect(d.review.dueCount).toBe(0);
  expect(d.review.upcoming[0].dueDay).toBe("2026-10-26");
  expect(d.user.hearts).toBe(5);
  expect(d.user.xp).toBe(20);
  expect(d.completedLessons).toBe(1);
  await expect(recommended()).toHaveCount(0);
  await expect(page.getByTestId("review-upcoming")).toContainText(
    "26 Oktober 2026",
  );
  await readable(page);
  await shot(page, "review-desktop-upcoming");
  await page
    .getByRole("button", { name: `Latihan ${l.title}`, exact: true })
    .click();
  await finishUI(page, l);
  await practice(page);
  expect((await dash(page)).review.upcoming[0].dueDay).toBe("2026-10-26");
  clock("2026-10-26T03:00:00Z");
  await page.reload();
  await expect(recommended()).toBeVisible();
  await expect(page.getByTestId("review-summary")).toContainText(
    "1 jatuh tempo",
  );
  await recommended().focus();
  await page.keyboard.press("Enter");
  await finishUI(page, l);
  await practice(page);
  await page.reload();
  d = await dash(page);
  expect(d.review.upcoming[0].dueDay).toBe("2026-10-29");
  expect(d.user.xp).toBe(20);
  expect(d.user.streak).toBe(2);
  expect(d.completedLessons).toBe(1);
  expect(d.units[1].lessons[0].status).toBe("locked");
  await expect(page.getByTestId("review-upcoming")).toContainText(
    "29 Oktober 2026",
  );
  expect(errors).toEqual([]);
});
test.describe("review mobile touch", () => {
  test.use({
    viewport: { width: 320, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  test("320px review dates and actions persist without crossing courses or accounts", async ({
    page,
    browser,
  }) => {
    const course = examCourses.find((c) => c.id === "ielts-general-training"),
      other = examCourses.find((c) => c.id === "ielts-academic"),
      l = course.lessons[0],
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await register(page);
    await select(page, course, true);
    await practice(page, true);
    await expect(page.getByTestId("review-empty")).toContainText(
      "Selesaikan satu pelajaran",
    );
    await page.getByRole("link", { name: "Belajar", exact: true }).tap();
    await page
      .getByRole("button", { name: `Mulai ${l.title}`, exact: true })
      .tap();
    await finishUI(page, l, { touch: true });
    await practice(page, true);
    await expect(page.getByTestId("review-upcoming")).toContainText(
      "26 Oktober 2026",
    );
    await readable(page);
    await shot(page, "review-mobile-upcoming");
    clock("2026-10-26T03:00:00Z");
    await page.reload();
    const recommend = page.getByRole("button", {
      name: `Ulas ${l.title}`,
      exact: true,
    });
    await expect(recommend).toBeVisible();
    await readable(page);
    await shot(page, "review-mobile-due");
    await recommend.tap();
    await finishUI(page, l, { touch: true });
    await practice(page, true);
    await expect(page.getByTestId("review-upcoming")).toContainText(
      "29 Oktober 2026",
    );
    await page.getByRole("link", { name: "Jalur", exact: true }).tap();
    await select(page, other, true);
    await practice(page, true);
    await expect(page.getByTestId("review-empty")).toContainText(
      "Selesaikan satu pelajaran",
    );
    expect((await dash(page)).review.upcomingCount).toBe(0);
    const ctx = await browser.newContext({
      viewport: { width: 320, height: 844 },
    });
    try {
      const second = await ctx.newPage();
      await second.goto("http://127.0.0.1:4327");
      const response = await second.request.post(
        "http://127.0.0.1:4327/api/auth/register",
        {
          data: {
            name: "Another Learner",
            email: `review-other-${randomUUID()}@example.test`,
            password: `Synthetic-${randomUUID()}!`,
          },
        },
      );
      expect(response.status()).toBe(201);
      const chose = await second.request.post(
        `http://127.0.0.1:4327/api/courses/${course.id}/select`,
        { data: {} },
      );
      expect(chose.status()).toBe(200);
      const res = await second.request.get(
        "http://127.0.0.1:4327/api/dashboard",
      );
      expect(res.status()).toBe(200);
      const d = await res.json();
      expect(d.review.recommendations).toEqual([]);
      expect(d.review.upcoming).toEqual([]);
      expect(d.user.xp).toBe(0);
    } finally {
      await ctx.close();
    }
    expect(errors).toEqual([]);
  });
});
