import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { examCourses } from "../../server/catalog.js";
const course = examCourses.find((c) => c.id === "ibt-current-2026"),
  shots = process.env.E2E_SHOTS || "qa/v6/screenshots";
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
  const check = await page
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
  expect(check.length).toBeGreaterThan(0);
  expect(check.every(Boolean)).toBe(true);
}
for (const touch of [false, true])
  test.describe(touch ? "word mobile" : "word desktop", () => {
    test.use({
      viewport: touch
        ? { width: 320, height: 844 }
        : { width: 1440, height: 1000 },
      hasTouch: touch,
      isMobile: touch,
    });
    test(`word recovery ${touch ? "touch" : "keyboard"} preserves full-payload retry and completes all iBT additions`, async ({
      page,
      baseURL,
    }) => {
      expect(baseURL).toBe("http://127.0.0.1:4326");
      const mode = touch ? "mobile" : "desktop",
        click = async (l) => (touch ? l.tap() : l.click()),
        errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const reg = await page.request.post("/api/auth/register", {
        data: {
          name: "Word Explorer",
          email: `word-ui-${randomUUID()}@example.test`,
          password: `Synthetic-${randomUUID()}!`,
        },
      });
      expect(reg.status()).toBe(201);
      await page.goto("/#/courses");
      await click(
        page.getByRole("button", {
          name: `Belajar ${course.name}`,
          exact: true,
        }),
      );
      await expect(
        page.getByRole("heading", { name: course.units[0].title, exact: true }),
      ).toBeVisible();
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
      const visited = new Set(),
        words = new Set();
      let retried = false,
        reloaded = false,
        wrongDone = false,
        arranged = 0;
      for (const [n, l] of course.lessons
        .filter((l) => l.unitId === course.id + "-v1-u2")
        .entries()) {
        await click(
          page.getByRole("button", { name: `Mulai ${l.title}`, exact: true }),
        );
        await expect(page).toHaveURL(/\/session\//);
        const aid = page.url().split("/session/")[1];
        for (let i = 0; i < 12; i++) {
          const read = await page.request.get(`/api/attempts/${aid}`);
          expect(read.status()).toBe(200);
          const state = await read.json();
          if (state.completed) break;
          const q = l.questions.find((q) => q.id === state.question.id);
          expect(q).toBeTruthy();
          visited.add(q.id);
          expect(state.question.accepted).toBeUndefined();
          await expect(
            page.getByRole("heading", { name: q.prompt, exact: true }),
          ).toBeInViewport();
          const wrong = n === 0 && q.id.endsWith("-q2") && !wrongDone;
          if (q.kind === "word") {
            expect(state.question.kind).toBe("word");
            expect(state.question.completion).toEqual(q.completion);
            const input = page.getByRole("textbox", {
              name: "Huruf yang hilang",
              exact: true,
            });
            await expect(input).toBeVisible();
            await expect(page.getByTestId("word-prefix")).toHaveText(
              q.completion.prefix,
            );
            expect(
              await page
                .getByTestId("word-prefix")
                .getAttribute("contenteditable"),
            ).not.toBe("true");
            const [before, after] = q.source.split("{{word}}");
            await expect(page.locator(".word-context")).toContainText(before);
            await expect(page.locator(".word-context")).toContainText(after);
            await expect(page.locator(".word-context")).not.toContainText(
              "{{word}}",
            );
            await expect(page.getByTestId("word-instruction")).toContainText(
              `hanya ${q.completion.missingLetters} huruf`,
            );
            if (!touch) {
              await expect(
                page.getByRole("heading", { name: q.prompt, exact: true }),
              ).toBeFocused();
              await page.keyboard.press("Tab");
              await expect(input).toBeFocused();
            }
            const tail = q.accepted[0].slice(q.completion.prefix.length);
            await input.fill(q.accepted[0]);
            await expect(input).toHaveValue(q.accepted[0]);
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeDisabled();
            await input.fill(tail.slice(1));
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeDisabled();
            await input.fill("1".repeat(q.completion.missingLetters));
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeDisabled();
            await input.fill(
              wrong
                ? "z".repeat(q.completion.missingLetters)
                : tail.toUpperCase(),
            );
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeEnabled();
            words.add(q.id);
            const geometry = await input.evaluate((el) => {
              const prefix =
                  el.parentElement.querySelector(".completion-prefix"),
                range = document.createRange();
              range.selectNodeContents(prefix);
              const style = getComputedStyle(el),
                ring =
                  parseFloat(style.outlineWidth) +
                  parseFloat(style.outlineOffset);
              return {
                gap:
                  el.getBoundingClientRect().left -
                  ring -
                  range.getBoundingClientRect().right,
                tailFits: el.scrollWidth <= el.clientWidth + 1,
                width: el.clientWidth,
                scroll: el.scrollWidth,
                value: el.value,
                font: style.font,
              };
            });
            expect(
              geometry.gap,
              "Focused input ring must not cover the fixed prefix",
            ).toBeGreaterThanOrEqual(0);
            expect(
              geometry.tailFits,
              "The complete entered suffix must remain visible: " +
                JSON.stringify(geometry),
            ).toBe(true);
            await readable(page);
            if (n === 0 && state.step === 0)
              await shot(page, `word-${mode}-input`);
            if (n === 0 && state.step === 0 && !retried) {
              const posts = [];
              page.on("request", (r) => {
                if (
                  r.method() === "POST" &&
                  r.url().endsWith(`/attempts/${aid}/answer`)
                )
                  posts.push(r.postDataJSON());
              });
              let hiddenReceipt;
              await page.route(
                `**/api/attempts/${aid}/answer`,
                async (r) => {
                  if (touch) {
                    const actual = await r.fetch();
                    expect(actual.status()).toBe(200);
                    hiddenReceipt = await actual.json();
                    expect(hiddenReceipt.correct).toBe(true);
                    expect(hiddenReceipt.correctAnswer).toBe(q.accepted[0]);
                  }
                  await r.abort("internetdisconnected");
                },
                { times: 1 },
              );
              await click(
                page.getByRole("button", { name: "PERIKSA", exact: true }),
              );
              await expect(page.getByRole("alert")).toContainText(
                "Koneksi terputus",
              );
              await expect(input).toBeDisabled();
              const still = await (
                await page.request.get(`/api/attempts/${aid}`)
              ).json();
              expect(still.step).toBe(touch ? 1 : 0);
              expect(still.solved).toBe(touch ? 1 : 0);
              expect(still.hearts).toBe(5);
              const retryResponse = page.waitForResponse(
                (r) =>
                  r.request().method() === "POST" &&
                  r.url().endsWith(`/attempts/${aid}/answer`),
              );
              await click(
                page.getByRole("button", {
                  name: "COBA KIRIM LAGI",
                  exact: true,
                }),
              );
              const returned = await retryResponse;
              expect(returned.status()).toBe(200);
              const retriedBody = await returned.json();
              if (touch) expect(retriedBody).toEqual(hiddenReceipt);
              await expect(page.getByTestId("feedback")).toContainText(
                "Tepat sekali!",
              );
              expect(posts).toHaveLength(2);
              expect(posts[0]).toEqual(posts[1]);
              expect(posts[0].answer).toBe(
                q.completion.prefix + tail.toUpperCase(),
              );
              retried = true;
              await click(
                page.getByRole("button", { name: "LANJUT", exact: true }),
              );
              await page.reload();
              expect(
                (await (await page.request.get(`/api/attempts/${aid}`)).json())
                  .step,
              ).toBe(1);
              reloaded = true;
              continue;
            }
          } else {
            await expect(page.locator(".prompt-bubble")).toHaveText(q.source);
            await readable(page);
            if (q.kind === "arrange") {
              for (const word of q.accepted[0].split(/\s+/))
                await click(
                  page
                    .locator(".word-bank")
                    .getByRole("button", { name: word, exact: true })
                    .first(),
                );
              arranged++;
              await shot(page, `ibt-${mode}-response-${arranged}`);
            } else if (q.kind === "text") {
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
              await input.fill(q.accepted[0]);
            } else
              await click(
                page.getByRole("button", { name: label(q), exact: true }),
              );
          }
          const response = page.waitForResponse(
            (r) =>
              r.request().method() === "POST" &&
              r.url().endsWith(`/attempts/${aid}/answer`),
          );
          await click(
            page.getByRole("button", { name: "PERIKSA", exact: true }),
          );
          const res = await response;
          expect(res.status()).toBe(200);
          const receipt = await res.json();
          expect(receipt.correct).toBe(!wrong);
          await expect(page.getByTestId("feedback")).toContainText(
            wrong ? q.accepted[0] : "Tepat sekali!",
          );
          if (wrong) {
            wrongDone = true;
            expect(receipt.correctAnswer).toBe("plan");
            expect(receipt.hearts).toBe(4);
            await readable(page);
            await shot(page, `word-${mode}-correction`);
          }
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
        course.lessons
          .filter((l) => l.unitId === course.id + "-v1-u2")
          .flatMap((l) => l.questions.map((q) => q.id))
          .sort(),
      );
      expect(words.size).toBe(9);
      expect(arranged).toBe(2);
      expect(retried && reloaded && wrongDone).toBe(true);
      let d = await (await page.request.get("/api/dashboard")).json();
      expect(d.completedLessons).toBe(6);
      expect(d.user.xp).toBe(120);
      expect(d.user.hearts).toBe(4);
      expect(d.units[1].lessons.every((l) => l.status === "done")).toBe(true);
      await shot(page, `ibt-${mode}-completed`);
      await click(page.getByRole("link", { name: "Jalur", exact: true }));
      const other = examCourses.find((c) => c.id === "ielts-academic");
      await click(
        page.getByRole("button", {
          name: `Belajar ${other.name}`,
          exact: true,
        }),
      );
      d = await (await page.request.get("/api/dashboard")).json();
      expect(d.completedLessons).toBe(0);
      expect(d.user.xp).toBe(120);
      expect(d.units[1].lessons.every((l) => l.status === "locked")).toBe(true);
      expect(errors).toEqual([]);
    });
  });
