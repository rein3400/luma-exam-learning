import { test, expect } from "@playwright/test";
import { randomUUID, createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { findCourse } from "../../server/catalog.js";
import { defaultAudioStore } from "../../server/audio.js";
const shots = process.env.E2E_SHOTS || "qa/v11/screenshots";
async function shot(page, name) {
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: false });
}
async function seed(page, course, lessonCount) {
  const r = await page.request.post("/api/auth/register", {
    data: {
      name: "Audio Explorer",
      email: `audio-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    },
  });
  expect(r.status()).toBe(201);
  expect(
    (
      await page.request.post(`/api/courses/${course.id}/select`, { data: {} })
    ).status(),
  ).toBe(200);
  for (const l of course.lessons.slice(0, lessonCount)) {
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
            q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0],
          requestId: randomUUID(),
        },
      });
      expect(a.status()).toBe(200);
      expect((await a.json()).correct).toBe(true);
    }
  }
}
async function readable(page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const ok = await page
    .locator(".prompt-bubble,.audio-player,.choice span,.audio-transcript p")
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
    );
  expect(ok).toBe(true);
}
for (const cid of ["itp-level-2", "itp-level-1"]) {
  const course = findCourse(cid),
    added = course.lessons.filter((l) => l.unitId === cid + "-v1-u3");
  for (const touch of [false, true])
    test.describe(
      cid + (touch ? " listening mobile" : " listening desktop"),
      () => {
        test.use({
          viewport: touch
            ? { width: 320, height: 844 }
            : { width: 1440, height: 1000 },
          hasTouch: touch,
          isMobile: touch,
        });
        test(`${cid} Listening ${touch ? "touch messages" : "keyboard responses"} decodes every clip with persistent progress`, async ({
          page,
          baseURL,
        }) => {
          test.setTimeout(300000);
          expect(baseURL).toBe("http://127.0.0.1:4331");
          const l = added[touch ? 1 : 0],
            mode = touch ? "mobile" : "desktop",
            click = (loc) => (touch ? loc.tap() : loc.click()),
            errors = [],
            observed = [];
          page.on("pageerror", (e) => errors.push(e.message));
          await seed(page, course, touch ? 7 : 6);
          await page.goto("/");
          await expect(
            page.getByRole("heading", {
              name: course.units[2].title,
              exact: true,
            }),
          ).toBeVisible();
          const pattern = "**/api/attempts/*/audio/*";
          if (!touch)
            await page.route(pattern, (r) => r.abort("internetdisconnected"));
          await click(
            page.getByRole("button", { name: `Mulai ${l.title}`, exact: true }),
          );
          await expect(page).toHaveURL(/\/session\//);
          const aid = page.url().split("/session/")[1];
          await expect(page.getByTestId("audio-player")).toBeVisible();
          if (!touch) {
            await expect(page.getByTestId("audio-error")).toBeVisible();
            await click(
              page.getByRole("button", {
                name: l.questions[0].accepted[0],
                exact: true,
              }),
            );
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeDisabled();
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
          const visited = new Set();
          let wrongDone = false,
            reloaded = false,
            lostAck = false;
          for (let turn = 0; turn < 9; turn++) {
            const read = await page.request.get(`/api/attempts/${aid}`);
            expect(read.status()).toBe(200);
            const s = await read.json();
            if (s.completed) break;
            const q = l.questions.find((q) => q.id === s.question.id),
              url = `/api/attempts/${aid}/audio/${q.id}`;
            expect(q).toBeTruthy();
            visited.add(q.id);
            expect(s.question.audio).toEqual({
              durationMs: q.audio.durationMs,
              synthetic: true,
            });
            for (const text of q.audio.transcript
              .filter((t) => t.speaker !== "Narrator")
              .map((t) => t.text))
              expect(JSON.stringify(s)).not.toContain(text);
            const media = page.locator("audio");
            await expect(media).toHaveAttribute("src", url);
            const play = page.getByRole("button", {
              name: "Putar audio",
              exact: true,
            });
            await expect(play).toBeEnabled();
            expect(await media.evaluate((a) => a.autoplay)).toBe(false);
            expect(await media.evaluate((a) => a.currentTime)).toBe(0);
            expect(await media.evaluate((a) => a.paused)).toBe(true);
            await expect(page.getByTestId("audio-transcript")).toHaveCount(0);
            const wrong = !wrongDone && s.step === (touch ? 3 : 1),
              value = wrong
                ? q.options.find((x) => !q.accepted.includes(x))
                : q.accepted[0];
            await click(page.getByRole("button", { name: value, exact: true }));
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeDisabled();
            const served = await page.request.get(url);
            expect(served.status()).toBe(200);
            expect(
              createHash("sha256")
                .update(await served.body())
                .digest("hex"),
            ).toBe(q.audio.sha256);
            if (s.step === 0) {
              await readable(page);
              await page.getByTestId("audio-player").scrollIntoViewIfNeeded();
              await shot(page, `${cid}-${mode}-player`);
            }
            if (!touch && s.step === 0) {
              for (
                let i = 0;
                i < 7 &&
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
            await expect(page.locator(".audio-status")).toHaveText(
              "Audio selesai. Pilih jawaban; kamu boleh memutar ulang.",
            );
            const clockText = (
              await page.locator(".audio-timeline span").innerText()
            )
              .split("/")
              .map((x) => x.trim());
            expect(clockText).toHaveLength(2);
            expect(clockText[0]).toBe(clockText[1]);
            expect(measured.played).toBeGreaterThan(1);
            observed.push({
              questionId: q.id,
              sha256: q.audio.sha256,
              ...measured,
            });
            await expect(
              page.getByRole("button", { name: "PERIKSA", exact: true }),
            ).toBeEnabled();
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
              await click(
                page.getByRole("button", { name: "PERIKSA", exact: true }),
              );
              await expect(page.getByRole("alert")).toContainText(
                "Koneksi terputus",
              );
              await expect(
                page.getByRole("button", { name: value, exact: true }),
              ).toBeDisabled();
              const accepted = await (
                await page.request.get(`/api/attempts/${aid}`)
              ).json();
              expect(accepted.completed).toBe(true);
              expect(accepted.step).toBe(s.step + 1);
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
              expect(posts[0].step).toBe(s.step);
              expect(posts[0].answer).toBe(value);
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
              await click(
                page.getByRole("button", { name: "PERIKSA", exact: true }),
              );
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
            await readable(page);
            if (wrong) {
              wrongDone = true;
              expect(body.hearts).toBe(4);
              await expect(
                page.getByRole("button", { name: value, exact: true }),
              ).toHaveAttribute("aria-invalid", "true");
            }
            if (touch || wrong) {
              const last = transcript.locator("p").last();
              await page.evaluate(() =>
                window.scrollTo({
                  top: document.documentElement.scrollHeight,
                  behavior: "instant",
                }),
              );
              expect(
                await last.evaluate((el) => {
                  const range = document.createRange();
                  range.selectNodeContents(el);
                  const r = [...range.getClientRects()].at(-1),
                    x = (r.left + r.right) / 2,
                    y = (r.top + r.bottom) / 2;
                  return (
                    y >= 0 &&
                    y <= innerHeight &&
                    el.contains(document.elementFromPoint(x, y))
                  );
                }),
              ).toBe(true);
              await shot(
                page,
                `${cid}-${mode}-${wrong ? "wrong-transcript" : "transcript"}`,
              );
            }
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
          await click(
            page.getByRole("button", {
              name: `Belajar ${findCourse(cid === "itp-level-1" ? "itp-level-2" : "itp-level-1").name}`,
              exact: true,
            }),
          );
          d = await (await page.request.get("/api/dashboard")).json();
          expect(d.completedLessons).toBe(0);
          expect(d.review.recommendations).toEqual([]);
          expect(errors).toEqual([]);
          mkdirSync(shots, { recursive: true });
          writeFileSync(
            `${shots}/${cid}-${mode}-playback.json`,
            JSON.stringify(
              {
                origin: baseURL,
                observed,
                uniqueQuestions: [...visited],
                noInjectedMediaEvents: true,
                completedAnswerLostAckVerified: lostAck,
              },
              null,
              2,
            ),
          );
        });
      },
    );
}
