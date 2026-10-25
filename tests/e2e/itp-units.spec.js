import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { examCourses } from "../../server/catalog.js";
const shots = process.env.E2E_SHOTS || "qa/v5/screenshots";
async function shot(page, name) {
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: false });
}
function label(q, key = q.accepted[0]) {
  return q.kind === "evidence"
    ? q.stimuli.flatMap((s) => s.sentences).find((s) => s.id === key).text
    : key;
}
async function readable(page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const values = await page
    .locator(".prompt-bubble, .stimulus-body")
    .evaluateAll((nodes) =>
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
  expect(values.length).toBeGreaterThan(0);
  expect(values.every(Boolean)).toBe(true);
}
for (const [cid, touch] of [
  ["itp-level-1", true],
  ["itp-level-2", false],
])
  test.describe(cid, () => {
    test.use({
      viewport: touch
        ? { width: 320, height: 844 }
        : { width: 1440, height: 1000 },
      hasTouch: touch,
      isMobile: touch,
    });
    test(`${cid} completes every new lesson with real controls, reload and separate branch progress`, async ({
      page,
      baseURL,
    }) => {
      expect(baseURL).toBe("http://127.0.0.1:4325");
      const course = examCourses.find((c) => c.id === cid),
        other = examCourses.find(
          (c) =>
            c.id === (cid === "itp-level-1" ? "itp-level-2" : "itp-level-1"),
        );
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const click = async (locator) =>
        touch ? locator.tap() : locator.click();
      const reg = await page.request.post("/api/auth/register", {
        data: {
          name: "ITP Explorer",
          email: `itp-${randomUUID()}@example.test`,
          password: `Synthetic-${randomUUID()}!`,
        },
      });
      expect(reg.status()).toBe(201);
      await page.goto("/#/courses");
      await expect(
        page.getByRole("heading", {
          name: "Pilih tujuan belajarmu",
          exact: true,
        }),
      ).toBeVisible();
      await click(
        page.getByRole("button", {
          name: `Belajar ${course.name}`,
          exact: true,
        }),
      );
      await expect(
        page.getByRole("heading", { name: course.units[0].title, exact: true }),
      ).toBeVisible();
      // Only the already-published prerequisites are API fixture setup; all appended lessons below use the UI.
      for (const l of course.lessons.slice(0, 2)) {
        const r = await page.request.post(`/api/lessons/${l.id}/start`, {
          data: { mode: "learn" },
        });
        expect(r.status()).toBe(201);
        const s = await r.json();
        for (const [step, q] of l.questions.entries()) {
          const a = await page.request.post(`/api/attempts/${s.id}/answer`, {
            data: {
              step,
              answer:
                q.kind === "arrange"
                  ? q.accepted[0].split(/\s+/)
                  : q.accepted[0],
              requestId: randomUUID(),
            },
          });
          expect(a.status()).toBe(200);
          expect((await a.json()).correct).toBe(true);
        }
      }
      await page.reload();
      await expect(
        page.getByRole("heading", { name: course.units[1].title, exact: true }),
      ).toBeVisible();
      await expect(page.getByTestId("course-coverage")).toContainText(
        "belum section lengkap",
      );
      await shot(page, `${cid}-path`);
      const reading = course.lessons.filter((l) => l.unitId === `${cid}-v1-u2`);
      expect(reading.map((l) => l.id)).toEqual(
        [1, 2, 3, 4].map((n) => `${cid}-v1-u2-l${n}`),
      );
      const visited = new Set();
      let wrongDone = false,
        reloaded = false,
        wordLimitChecked = 0,
        arranged = 0;
      for (const [n, l] of reading.entries()) {
        const start = page.getByRole("button", {
          name: `Mulai ${l.title}`,
          exact: true,
        });
        await expect(start).toBeEnabled();
        await click(start);
        await expect(page).toHaveURL(/\/session\//);
        const aid = page.url().split("/session/")[1];
        for (let i = 0; i < 10; i++) {
          const read = await page.request.get(`/api/attempts/${aid}`);
          expect(read.status()).toBe(200);
          const state = await read.json();
          if (state.completed) break;
          const q = l.questions.find((q) => q.id === state.question.id);
          expect(q).toBeTruthy();
          visited.add(q.id);
          expect(state.question.accepted).toBeUndefined();
          await expect(page.locator(".prompt-bubble")).toHaveText(q.source);
          await expect(
            page.getByRole("heading", { name: q.prompt, exact: true }),
          ).toBeInViewport();
          await readable(page);
          const wrong = n === 3 && q.id.endsWith("-q6") && !wrongDone;
          if (q.kind === "text") {
            const input = page.getByRole("textbox", {
              name: "Jawabanmu",
              exact: true,
            });
            await input.fill(
              Array(q.answerPolicy.maxWords + 1)
                .fill("extra")
                .join(" "),
            );
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeDisabled();
            wordLimitChecked++;
            await input.fill(q.accepted[0]);
          } else if (q.kind === "arrange") {
            const bank = page.locator(".word-bank"),
              answer = page.locator(".answer-line");
            const words = q.accepted[0].split(/\s+/);
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeDisabled();
            await click(
              bank.getByRole("button", { name: words[0], exact: true }).first(),
            );
            await expect(answer.getByRole("button")).toHaveCount(1);
            await click(
              answer.getByRole("button", {
                name: `Hapus ${words[0]}`,
                exact: true,
              }),
            );
            await expect(answer.getByRole("button")).toHaveCount(0);
            for (const word of words)
              await click(
                bank.getByRole("button", { name: word, exact: true }).first(),
              );
            expect(
              (await answer.getByRole("button").allTextContents()).join(" "),
            ).toBe(q.accepted[0]);
            arranged++;
            await shot(page, `${cid}-arrange-${n + 1}`);
          } else {
            const key = wrong
                ? q.options.find((x) => !q.accepted.includes(x))
                : q.accepted[0],
              target = label(q, key);
            const button = page.getByRole("button", {
              name: target,
              exact: true,
            });
            if (touch) await button.tap();
            else {
              await expect(
                page.getByRole("heading", { name: q.prompt, exact: true }),
              ).toBeFocused();
              const labels =
                q.kind === "evidence"
                  ? q.stimuli.flatMap((s) => s.sentences.map((s) => s.text))
                  : q.options;
              const index = labels.indexOf(target);
              expect(index).toBeGreaterThanOrEqual(0);
              for (let t = 0; t <= index; t++) await page.keyboard.press("Tab");
              await expect(button).toBeFocused();
              await page.keyboard.press("Space");
            }
            await expect(button).toHaveAttribute("aria-pressed", "true");
          }
          if (!touch && n === 2 && q.id.endsWith("-q1"))
            await shot(page, "itp-level-1-embedded-question");
          const response = page.waitForResponse(
            (r) =>
              r.request().method() === "POST" &&
              r.url().endsWith(`/attempts/${aid}/answer`),
          );
          await click(
            page.getByRole("button", { name: "PERIKSA", exact: true }),
          );
          const receipt = await response;
          expect(receipt.status()).toBe(200);
          const body = await receipt.json();
          expect(body.correct).toBe(!wrong);
          await expect(page.getByTestId("feedback")).toContainText(
            wrong ? label(q) : "Tepat sekali!",
          );
          if (wrong) {
            wrongDone = true;
            expect(body.correctAnswer).toBe(label(q));
            await page.evaluate(() =>
              window.scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: "instant",
              }),
            );
            await expect
              .poll(() =>
                page.evaluate(
                  () =>
                    document
                      .querySelector(".lesson-footer")
                      .getBoundingClientRect().top -
                    [...document.querySelectorAll(".evidence-sentence")]
                      .at(-1)
                      .getBoundingClientRect().bottom,
                ),
              )
              .toBeGreaterThanOrEqual(-1);
            await readable(page);
            await shot(page, `${cid}-long-feedback`);
          }
          if (n === 0 && state.step === 2 && !reloaded) {
            await page.reload();
            const resumed = await (
              await page.request.get(`/api/attempts/${aid}`)
            ).json();
            expect(resumed.step).toBe(3);
            expect(resumed.id).toBe(aid);
            reloaded = true;
          } else
            await click(
              page.getByRole("button", { name: "LANJUT", exact: true }),
            );
        }
        await expect(
          page.getByRole("heading", { name: "Pelajaran tuntas!", exact: true }),
        ).toBeVisible();
        await page.reload();
        await expect(
          page.getByRole("heading", { name: "Pelajaran tuntas!", exact: true }),
        ).toBeVisible();
        await click(
          page.getByRole("button", { name: "KEMBALI KE JALUR", exact: true }),
        );
      }
      expect([...visited].sort()).toEqual(
        reading.flatMap((l) => l.questions.map((q) => q.id)).sort(),
      );
      expect(visited.size).toBe(24);
      expect(wordLimitChecked).toBe(4);
      expect(arranged).toBe(3);
      expect(wrongDone && reloaded).toBe(true);
      const done = await (await page.request.get("/api/dashboard")).json();
      expect(done.completedLessons).toBe(6);
      expect(done.user.xp).toBe(120);
      expect(done.user.hearts).toBe(4);
      expect(done.units[1].lessons.every((l) => l.status === "done")).toBe(
        true,
      );
      await shot(page, `${cid}-completed`);
      await click(page.getByRole("link", { name: "Jalur", exact: true }));
      await click(
        page.getByRole("button", {
          name: `Belajar ${other.name}`,
          exact: true,
        }),
      );
      await expect(
        page.getByRole("heading", { name: other.units[0].title, exact: true }),
      ).toBeVisible();
      let d = await (await page.request.get("/api/dashboard")).json();
      expect(d.completedLessons).toBe(0);
      expect(d.user.xp).toBe(120);
      expect(d.units[1].lessons.every((l) => l.status === "locked")).toBe(true);
      await click(page.getByRole("link", { name: "Jalur", exact: true }));
      await click(
        page.getByRole("button", {
          name: `Belajar ${course.name}`,
          exact: true,
        }),
      );
      await page.reload();
      d = await (await page.request.get("/api/dashboard")).json();
      expect(d.course.id).toBe(cid);
      expect(d.completedLessons).toBe(6);
      expect(errors).toEqual([]);
    });
  });
