import { test, expect } from "@playwright/test";
import { randomUUID, createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { findCourse } from "../../server/catalog.js";
const shots = process.env.E2E_SHOTS || "qa/v10/screenshots";
async function shot(page, name) {
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: false });
}
async function seed(page, course, n) {
  const r = await page.request.post("/api/auth/register", {
    data: {
      name: "Listening Explorer",
      email: `typed-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    },
  });
  expect(r.status()).toBe(201);
  expect(
    (
      await page.request.post(`/api/courses/${course.id}/select`, { data: {} })
    ).status(),
  ).toBe(200);
  for (const l of course.lessons.slice(0, n)) {
    const start = await page.request.post(`/api/lessons/${l.id}/start`, {
      data: { mode: "learn" },
    });
    expect(start.status()).toBe(201);
    const s = await start.json();
    for (const [step, q] of l.questions.entries()) {
      const answer = await page.request.post(`/api/attempts/${s.id}/answer`, {
        data: {
          step,
          answer:
            q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0],
          requestId: randomUUID(),
        },
      });
      expect(answer.status()).toBe(200);
      expect((await answer.json()).correct).toBe(true);
    }
  }
}
async function readable(page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    await page
      .locator(
        ".prompt-bubble,.audio-player,.typing-label textarea,.typing-label span,.audio-transcript p",
      )
      .evaluateAll((nodes) =>
        nodes.every((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const b = el.getBoundingClientRect();
          return (
            [...range.getClientRects()].every(
              (r) => r.left >= b.left - 1 && r.right <= b.right + 1,
            ) && el.scrollWidth <= el.clientWidth + 1
          );
        }),
      ),
  ).toBe(true);
}
async function endReadable(page, locator) {
  expect(
    await locator.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rect = [...range.getClientRects()].at(-1);
      if (!rect) return false;
      const x = (rect.left + rect.right) / 2,
        y = (rect.top + rect.bottom) / 2;
      return (
        y >= 0 &&
        y <= innerHeight &&
        el.contains(document.elementFromPoint(x, y))
      );
    }),
  ).toBe(true);
}
for (const cid of ["ielts-academic", "ielts-general-training"])
  for (const touch of [false, true])
    test.describe(cid + (touch ? " typed touch" : " typed keyboard"), () => {
      test.use({
        viewport: touch
          ? { width: 320, height: 844 }
          : { width: 1440, height: 1000 },
        hasTouch: touch,
        isMobile: touch,
      });
      test(
        cid +
          " typed Listening " +
          (touch ? "corrections and conditions" : "requested details") +
          " naturally plays every clip and saves exact answers",
        async ({ page, baseURL }) => {
          test.setTimeout(300000);
          expect(baseURL).toBe("http://127.0.0.1:4330");
          const c = findCourse(cid),
            l = c.lessons.filter((l) => l.unitId === cid + "-v1-u3")[
              touch ? 1 : 0
            ],
            mode = touch ? "mobile" : "desktop",
            name = cid + "-" + mode,
            click = (loc) => (touch ? loc.tap() : loc.click()),
            errors = [],
            observed = [],
            visited = new Set();
          page.on("pageerror", (e) => errors.push(e.message));
          await seed(page, c, touch ? 7 : 6);
          await page.goto("/");
          await expect(
            page.getByRole("heading", { name: c.units[2].title, exact: true }),
          ).toBeVisible();
          const pattern = "**/api/attempts/*/audio/*";
          if (!touch)
            await page.route(pattern, (r) => r.abort("internetdisconnected"));
          await click(
            page.getByRole("button", { name: `Mulai ${l.title}`, exact: true }),
          );
          await expect(page).toHaveURL(/\/session\//);
          const aid = page.url().split("/session/")[1],
            input = page.getByRole("textbox", {
              name: "Jawabanmu",
              exact: true,
            }),
            check = page.getByRole("button", { name: "PERIKSA", exact: true });
          await expect(page.getByTestId("audio-player")).toBeVisible();
          if (!touch) {
            await expect(page.getByTestId("audio-error")).toBeVisible();
            await input.fill(l.questions[0].accepted[0]);
            await expect(check).toBeDisabled();
            await page.reload();
            await expect(page.getByTestId("audio-error")).toBeVisible();
            expect(
              (await (await page.request.get(`/api/attempts/${aid}`)).json())
                .step,
            ).toBe(0);
            await page.unroute(pattern);
            await click(
              page.getByRole("button", {
                name: "Coba muat audio lagi",
                exact: true,
              }),
            );
          }
          let wrongDone = false,
            reloaded = false,
            lostAck = false;
          for (let turn = 0; turn < 9; turn++) {
            const read = await page.request.get(`/api/attempts/${aid}`);
            expect(read.status()).toBe(200);
            const s = await read.json();
            if (s.completed) break;
            const q = l.questions.find((q) => q.id === s.question.id);
            expect(q).toBeTruthy();
            visited.add(q.id);
            expect(s.question.kind).toBe("text");
            expect(s.question.answerPolicy).toEqual({
              normalization: "case-space",
              maxWords: 1,
            });
            expect(s.question.audio).toEqual({
              durationMs: q.audio.durationMs,
              synthetic: true,
            });
            expect(JSON.stringify(s)).not.toContain('"accepted"');
            for (const t of q.audio.transcript)
              expect(JSON.stringify(s)).not.toContain(t.text);
            const url = `/api/attempts/${aid}/audio/${q.id}`,
              media = page.locator("audio"),
              play = page.getByRole("button", {
                name: "Putar audio",
                exact: true,
              });
            await expect(media).toHaveAttribute("src", url);
            await expect(play).toBeEnabled();
            expect(await media.evaluate((a) => a.autoplay)).toBe(false);
            expect(await media.evaluate((a) => a.currentTime)).toBe(0);
            expect(await media.evaluate((a) => a.paused)).toBe(true);
            await expect(page.getByTestId("audio-transcript")).toHaveCount(0);
            const wrong = !wrongDone && s.step === (touch ? 3 : 1),
              value = wrong
                ? touch
                  ? q.accepted[0] + "."
                  : q.accepted[0].slice(0, -1)
                : " " + q.accepted[0].toUpperCase() + " ";
            await input.fill("the " + q.accepted[0]);
            await expect(page.getByTestId("answer-policy")).toContainText(
              "2 kata terisi",
            );
            await expect(check).toBeDisabled();
            await input.fill(value);
            await expect(page.getByTestId("answer-policy")).toContainText(
              "1 kata terisi",
            );
            await expect(check).toBeDisabled();
            const served = await page.request.get(url);
            expect(served.status()).toBe(200);
            expect(
              createHash("sha256")
                .update(await served.body())
                .digest("hex"),
            ).toBe(q.audio.sha256);
            await readable(page);
            if (s.step === 0) {
              await page.getByTestId("audio-player").scrollIntoViewIfNeeded();
              await shot(page, `${name}-player`);
            }
            if (!touch && s.step === 0) {
              await input.focus();
              for (
                let i = 0;
                i < 8 &&
                !(await play.evaluate((e) => e === document.activeElement));
                i++
              )
                await page.keyboard.press("Shift+Tab");
              await expect(play).toBeFocused();
              await page.keyboard.press("Space");
            } else await click(play);
            await expect
              .poll(() => media.evaluate((a) => a.currentTime))
              .toBeGreaterThan(0.2);
            if (touch && s.step === 0) {
              await click(
                page.getByRole("button", { name: "Jeda audio", exact: true }),
              );
              const paused = await media.evaluate((a) => a.currentTime);
              await page.waitForTimeout(300);
              expect(
                Math.abs((await media.evaluate((a) => a.currentTime)) - paused),
              ).toBeLessThan(0.1);
              await click(
                page.getByRole("button", {
                  name: "Ulang dari awal",
                  exact: true,
                }),
              );
              await expect
                .poll(() => media.evaluate((a) => a.currentTime))
                .toBeGreaterThan(0.2);
            }
            await expect
              .poll(() => media.evaluate((a) => a.ended), {
                timeout: q.audio.durationMs + 6000,
              })
              .toBe(true);
            await expect(page.locator(".audio-status")).toHaveText(
              "Audio selesai. Tulis jawabanmu; kamu boleh memutar ulang.",
            );
            const measured = await media.evaluate((a) => ({
              durationMs: Math.round(a.duration * 1000),
              played: a.played.length ? a.played.end(a.played.length - 1) : 0,
              current: a.currentTime,
              rate: a.playbackRate,
            }));
            expect(
              Math.abs(measured.durationMs - q.audio.durationMs),
            ).toBeLessThanOrEqual(1);
            expect(measured.rate).toBe(1);
            expect(measured.played).toBeGreaterThan(1);
            const clock = (
              await page.locator(".audio-timeline span").innerText()
            )
              .split("/")
              .map((x) => x.trim());
            expect(clock).toHaveLength(2);
            expect(clock[0]).toBe(clock[1]);
            observed.push({
              questionId: q.id,
              sha256: q.audio.sha256,
              ...measured,
            });
            await input.fill("the " + q.accepted[0]);
            await expect(check).toBeDisabled();
            await expect(page.getByTestId("answer-policy")).toHaveClass(
              /over-word-limit/,
            );
            await input.fill(value);
            await expect(check).toBeEnabled();
            if (s.step === 0) {
              await input.evaluate((el) =>
                el.scrollIntoView({ block: "center" }),
              );
              await shot(page, `${name}-typed-answer`);
            }
            let r;
            if (touch && s.solved === 5 && !lostAck) {
              const posts = [],
                record = (req) => {
                  if (
                    req.method() === "POST" &&
                    req.url().endsWith(`/attempts/${aid}/answer`)
                  )
                    posts.push(req.postDataJSON());
                };
              page.on("request", record);
              let hidden;
              const before = await (
                await page.request.get("/api/dashboard")
              ).json();
              await page.route(
                `**/api/attempts/${aid}/answer`,
                async (route) => {
                  const actual = await route.fetch();
                  expect(actual.status()).toBe(200);
                  hidden = await actual.json();
                  expect(hidden.completed).toBe(true);
                  expect(hidden.correct).toBe(true);
                  await route.abort("internetdisconnected");
                },
                { times: 1 },
              );
              await click(check);
              await expect(page.getByRole("alert")).toContainText(
                "Koneksi terputus",
              );
              await expect(input).toBeDisabled();
              await expect(input).toHaveValue(value);
              const committed = await (
                await page.request.get(`/api/attempts/${aid}`)
              ).json();
              expect(committed.completed).toBe(true);
              expect(committed.step).toBe(s.step + 1);
              const after = await (
                await page.request.get("/api/dashboard")
              ).json();
              expect(after.completedLessons).toBe(before.completedLessons + 1);
              expect(after.user.xp).toBe(before.user.xp + 20);
              const response = page.waitForResponse(
                (res) =>
                  res.request().method() === "POST" &&
                  res.url().endsWith(`/attempts/${aid}/answer`),
              );
              await click(
                page.getByRole("button", {
                  name: "COBA KIRIM LAGI",
                  exact: true,
                }),
              );
              r = await response;
              expect(await r.json()).toEqual(hidden);
              expect(posts).toHaveLength(2);
              expect(posts[1]).toEqual(posts[0]);
              expect(posts[0].answer).toBe(value);
              expect(posts[0].step).toBe(s.step);
              expect(
                await (await page.request.get("/api/dashboard")).json(),
              ).toEqual(after);
              page.off("request", record);
              lostAck = true;
            } else {
              const response = page.waitForResponse(
                (res) =>
                  res.request().method() === "POST" &&
                  res.url().endsWith(`/attempts/${aid}/answer`),
              );
              await click(check);
              r = await response;
            }
            expect(r.status()).toBe(200);
            const body = await r.json();
            expect(body.correct).toBe(!wrong);
            expect(body.audioTranscript).toEqual(q.audio.transcript);
            const transcript = page.getByTestId("audio-transcript");
            await expect(transcript).toBeVisible();
            for (const t of q.audio.transcript)
              await expect(transcript).toContainText(t.text);
            await expect(input).toBeDisabled();
            await expect(input).toHaveValue(value);
            await readable(page);
            await page.evaluate(() =>
              window.scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: "instant",
              }),
            );
            await endReadable(page, transcript.locator("p").last());
            await endReadable(page, page.getByTestId("answer-policy"));
            if (wrong) {
              wrongDone = true;
              expect(body.hearts).toBe(4);
              await expect(page.getByTestId("feedback")).toContainText(
                q.accepted[0],
              );
              await shot(page, `${name}-wrong-transcript`);
            } else if (touch && s.step === 0)
              await shot(page, `${name}-transcript`);
            await click(
              page.getByRole("button", { name: "LANJUT", exact: true }),
            );
            if (!reloaded) {
              await expect(media).not.toHaveAttribute("src", url);
              await page.reload();
              reloaded = true;
            }
          }
          expect([...visited].sort()).toEqual(
            l.questions.map((q) => q.id).sort(),
          );
          expect(wrongDone && reloaded).toBe(true);
          expect(lostAck).toBe(touch);
          await expect(
            page.getByRole("heading", {
              name: "Pelajaran tuntas!",
              exact: true,
            }),
          ).toBeVisible();
          await page.reload();
          await expect(
            page.getByRole("heading", {
              name: "Pelajaran tuntas!",
              exact: true,
            }),
          ).toBeVisible();
          let d = await (await page.request.get("/api/dashboard")).json();
          expect(d.completedLessons).toBe(touch ? 8 : 7);
          expect(d.user.xp).toBe(touch ? 160 : 140);
          expect(d.user.hearts).toBe(4);
          await click(
            page.getByRole("button", { name: "KEMBALI KE JALUR", exact: true }),
          );
          await click(page.getByRole("link", { name: "Jalur", exact: true }));
          const other = findCourse(
            cid === "ielts-academic"
              ? "ielts-general-training"
              : "ielts-academic",
          );
          await click(
            page.getByRole("button", {
              name: `Belajar ${other.name}`,
              exact: true,
            }),
          );
          d = await (await page.request.get("/api/dashboard")).json();
          expect(d.completedLessons).toBe(0);
          expect(d.review.recommendations).toEqual([]);
          expect(errors).toEqual([]);
          mkdirSync(shots, { recursive: true });
          writeFileSync(
            `${shots}/${name}-playback.json`,
            JSON.stringify(
              {
                origin: baseURL,
                courseId: cid,
                observed,
                uniqueQuestions: [...visited],
                noInjectedMediaEvents: true,
                completedAnswerLostAckVerified: lostAck,
              },
              null,
              2,
            ),
          );
        },
      );
    });
