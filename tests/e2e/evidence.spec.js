import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { examCourses } from "../../server/catalog.js";
const course = examCourses.find((c) => c.id === "toeic-lr");
const shots = process.env.E2E_SHOTS || "qa/v3/screenshots";
async function shot(page, name) {
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: false });
}
async function setup(page, count) {
  const r = await page.request.post("/api/auth/register", {
    data: {
      name: "Reading Explorer",
      email: `reading-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    },
  });
  expect(r.status()).toBe(201);
  expect(
    (
      await page.request.post("/api/courses/toeic-lr/select", { data: {} })
    ).status(),
  ).toBe(200);
  for (const l of course.lessons.slice(0, count)) {
    const r = await page.request.post(`/api/lessons/${l.id}/start`, {
      data: { mode: "learn" },
    });
    expect(r.status()).toBe(201);
    const s = await r.json();
    for (let step = 0; step < l.questions.length; step++) {
      const q = l.questions[step];
      const a = await page.request.post(`/api/attempts/${s.id}/answer`, {
        data: {
          step,
          answer:
            q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0],
          requestId: randomUUID(),
        },
      });
      expect(a.status()).toBe(200);
      expect((await a.json()).correct).toBe(true);
    }
    expect(
      (await (await page.request.get(`/api/attempts/${s.id}`)).json())
        .completed,
    ).toBe(true);
  }
  await page.goto("/#/learn");
  await expect(
    page.getByRole("heading", { name: "Operasi Pengiriman", exact: true }),
  ).toBeVisible();
}
function answerText(q) {
  return q.kind === "evidence"
    ? q.stimuli.flatMap((s) => s.sentences).find((s) => s.id === q.accepted[0])
        .text
    : q.accepted[0];
}
async function readable(page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const checked = await page.locator(".stimulus-body").evaluateAll((nodes) =>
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
  expect(checked.length).toBeGreaterThan(0);
  expect(checked.every(Boolean)).toBe(true);
}
async function finish(page, touch = false, shotSuffix = "") {
  await expect(page).toHaveURL(/\/session\//);
  const id = page.url().split("/session/")[1];
  let captured = false;
  for (let i = 0; i < 20; i++) {
    const r = await page.request.get(`/api/attempts/${id}`);
    expect(r.status()).toBe(200);
    const s = await r.json();
    if (s.completed) break;
    const q = course.lessons
      .find((l) => l.id === s.lessonId)
      .questions.find((q) => q.id === s.question.id);
    await expect(page.locator(".prompt-bubble")).toHaveText(q.source);
    await expect(
      page.getByRole("heading", { name: q.prompt, exact: true }),
    ).toBeInViewport();
    await readable(page);
    if (!touch) {
      await expect(
        page.getByRole("heading", { name: q.prompt, exact: true }),
      ).toBeFocused();
      await page.keyboard.press("Tab");
    }
    if (q.kind === "text") {
      const input = page.getByRole("textbox", {
        name: "Jawabanmu",
        exact: true,
      });
      if (!touch) await expect(input).toBeFocused();
      await input.fill(q.accepted[0]);
    } else {
      const button = page.getByRole("button", {
        name: answerText(q),
        exact: true,
      });
      if (touch) await button.tap();
      else {
        const labels =
          q.kind === "evidence"
            ? q.stimuli.flatMap((s) => s.sentences.map((x) => x.text))
            : q.options;
        await expect(
          page.getByRole("button", { name: labels[0], exact: true }),
        ).toBeFocused();
        const target = labels.indexOf(answerText(q));
        expect(target).toBeGreaterThanOrEqual(0);
        for (let n = 0; n < target; n++) await page.keyboard.press("Tab");
        await expect(button).toBeFocused();
        await page.keyboard.press("Space");
      }
      await expect(button).toHaveAttribute("aria-pressed", "true");
    }
    if (touch && q.kind === "evidence" && !captured) {
      await shot(
        page,
        `evidence-mobile-selected${shotSuffix ? "-" + shotSuffix : ""}`,
      );
      captured = true;
    }
    const check = page.getByRole("button", { name: "PERIKSA", exact: true });
    if (touch) await check.tap();
    else await check.click();
    await expect(page.getByTestId("feedback")).toContainText("Tepat sekali!");
    const next = page.getByRole("button", { name: "LANJUT", exact: true });
    if (touch) await next.tap();
    else await next.click();
  }
  await expect(
    page.getByRole("heading", { name: "Pelajaran tuntas!", exact: true }),
  ).toBeVisible();
  return id;
}

test("desktop evidence selection retries one real failed answer and resumes acknowledged progress", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setup(page, 2);
  await page
    .getByRole("button", {
      name: "Mulai Label dulu, baru berangkat",
      exact: true,
    })
    .click();
  await expect(page).toHaveURL(/\/session\//);
  const id = page.url().split("/session/")[1];
  const l = course.lessons.find((l) => l.id === "toeic-lr-v1-u2-l1"),
    q = l.questions[0],
    wrong = q.stimuli[0].sentences[0].text;
  await expect(page.locator(".prompt-bubble")).toHaveText(q.source);
  expect(
    (await (await page.request.get(`/api/attempts/${id}`)).json()).question
      .kind,
  ).toBe("evidence");
  await expect(
    page.getByRole("button", { name: answerText(q), exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "PERIKSA", exact: true }),
  ).toBeDisabled();
  await readable(page);
  const button = page.getByRole("button", { name: wrong, exact: true });
  await button.focus();
  await button.press("Space");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await shot(page, "evidence-desktop-selected");
  const submissions = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith(`/attempts/${id}/answer`))
      submissions.push(r.postDataJSON());
  });
  await page.route(
    `**/api/attempts/${id}/answer`,
    (r) => r.abort("internetdisconnected"),
    { times: 1 },
  );
  await page.getByRole("button", { name: "PERIKSA", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Koneksi terputus");
  await expect(button).toBeDisabled();
  const unconfirmed = await (
    await page.request.get(`/api/attempts/${id}`)
  ).json();
  expect(unconfirmed.step).toBe(0);
  expect(unconfirmed.hearts).toBe(5);
  await page
    .getByRole("button", { name: "COBA KIRIM LAGI", exact: true })
    .click();
  await expect(page.getByTestId("feedback")).toContainText(answerText(q));
  expect(submissions).toHaveLength(2);
  expect(submissions[1]).toEqual(submissions[0]);
  await shot(page, "evidence-desktop-feedback");
  await page.reload();
  await expect(page.locator(".prompt-bubble")).toHaveText(
    l.questions[1].source,
  );
  expect(
    (await (await page.request.get(`/api/attempts/${id}`)).json()).step,
  ).toBe(1);
  await finish(page);
  await page
    .getByRole("button", { name: "KEMBALI KE JALUR", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Mulai Berangkat cepat belum tentu cocok",
      exact: true,
    }),
  ).toBeEnabled();
  const d = await (await page.request.get("/api/dashboard")).json();
  expect(d.completedLessons).toBe(3);
  expect(d.user.xp).toBe(60);
  expect(d.user.hearts).toBe(4);
  expect(errors).toEqual([]);
});
test.describe("evidence mobile touch", () => {
  test.use({ hasTouch: true, isMobile: true });
  test("three-document transfer and sentence selection are usable at320px through completion", async ({
    page,
  }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 320, height: 844 });
    await setup(page, 5);
    await page
      .getByRole("button", {
        name: "Mulai Perubahan terakhir sebelum pameran",
        exact: true,
      })
      .tap();
    await expect(page.getByRole("region")).toHaveCount(3);
    await readable(page);
    await shot(page, "shipping-transfer-mobile");
    await finish(page, true);
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Pelajaran tuntas!", exact: true }),
    ).toBeVisible();
    const d = await (await page.request.get("/api/dashboard")).json();
    expect(d.completedLessons).toBe(6);
    expect(d.user.xp).toBe(120);
    expect(d.units[1].lessons.every((l) => l.status === "done")).toBe(true);
    expect(errors).toEqual([]);
  });

  test("middle shipping lessons keep long wrong-evidence feedback clear of source controls at320px", async ({
    page,
  }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 320, height: 844 });
    await setup(page, 3);
    const l = course.lessons.find((l) => l.id === "toeic-lr-v1-u2-l2");
    await page
      .getByRole("button", { name: `Mulai ${l.title}`, exact: true })
      .tap();
    for (const q of l.questions.slice(0, 2)) {
      await expect(page.locator(".prompt-bubble")).toHaveText(q.source);
      await page
        .getByRole("button", { name: answerText(q), exact: true })
        .tap();
      await page.getByRole("button", { name: "PERIKSA", exact: true }).tap();
      await expect(page.getByTestId("feedback")).toContainText("Tepat sekali!");
      await page.getByRole("button", { name: "LANJUT", exact: true }).tap();
    }
    const q = l.questions[2];
    await expect(page.locator(".prompt-bubble")).toHaveText(q.source);
    await page
      .getByRole("button", {
        name: q.stimuli[0].sentences[0].text,
        exact: true,
      })
      .tap();
    await page.getByRole("button", { name: "PERIKSA", exact: true }).tap();
    await expect(page.getByTestId("feedback")).toContainText(answerText(q));
    await page.evaluate(() =>
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      }),
    );
    await shot(page, "evidence-mobile-long-feedback");
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.querySelector(".lesson-footer").getBoundingClientRect()
              .top -
            [...document.querySelectorAll(".evidence-sentence")]
              .at(-1)
              .getBoundingClientRect().bottom,
        ),
      )
      .toBeGreaterThanOrEqual(-1);
    await readable(page);
    await page.getByRole("button", { name: "LANJUT", exact: true }).tap();
    await finish(page, true, "posters");
    await page
      .getByRole("button", { name: "KEMBALI KE JALUR", exact: true })
      .tap();
    await page
      .getByRole("button", {
        name: "Mulai Harga awal bukan biaya akhir",
        exact: true,
      })
      .tap();
    await finish(page, true, "quotes");
    const d = await (await page.request.get("/api/dashboard")).json();
    expect(d.completedLessons).toBe(5);
    expect(d.user.xp).toBe(100);
    expect(d.user.hearts).toBe(4);
    expect(errors).toEqual([]);
  });
});
