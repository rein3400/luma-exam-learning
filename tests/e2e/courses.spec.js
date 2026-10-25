import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { examCourses } from "../../server/catalog.js";
const shots = process.env.E2E_SHOTS || "qa/v2/screenshots";
async function screenshot(page, name) {
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: false });
}
async function register(page, ui = false) {
  const data = {
    name: "Exam Learner",
    email: `exam-${randomUUID()}@example.test`,
    password: `Synthetic-${randomUUID()}!`,
  };
  if (ui) {
    await page.goto("/");
    await page.getByLabel("Nama panggilan").fill(data.name);
    await page.getByLabel("Email", { exact: true }).fill(data.email);
    await page.getByLabel("Kata sandi", { exact: true }).fill(data.password);
    await page.getByRole("button", { name: "BUAT AKUN", exact: true }).click();
  } else {
    const r = await page.request.post("/api/auth/register", { data });
    expect(r.status()).toBe(201);
    await page.goto("/#/courses");
    await page.reload();
  }
  await expect(
    page.getByRole("heading", { name: "Pilih tujuan belajarmu", exact: true }),
  ).toBeVisible();
  return data;
}
async function select(page, id) {
  const c = examCourses.find((c) => c.id === id);
  await page
    .getByRole("button", { name: `Belajar ${c.name}`, exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: c.units[0].title, exact: true }),
  ).toBeVisible();
}

test("real signup leads to nine truthful exam profiles, selection retry and persistent private choice", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await register(page, true);
  await expect(page.locator("[data-course-id]")).toHaveCount(9);
  await screenshot(page, "exam-catalog-desktop");
  await page
    .getByRole("button", { name: "Rencana TOEIC Speaking", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Belum tersedia");
  await expect(page.getByRole("dialog")).toContainText("Read aloud");
  await page.getByRole("button", { name: "MENGERTI", exact: true }).click();
  await page.route(
    "**/api/courses/itp-level-1/select",
    (r) => r.abort("internetdisconnected"),
    { times: 1 },
  );
  await page
    .getByRole("button", { name: "Belajar TOEFL ITP Level 1", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText("Koneksi terputus");
  await select(page, "itp-level-1");
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Inti kalimat, inti bacaan",
      exact: true,
    }),
  ).toBeVisible();
  expect(
    (await (await page.request.get("/api/me")).json()).user.activeCourseId,
  ).toBe("itp-level-1");
  await expect(page.getByTestId("course-coverage")).toContainText("Listening");
  await screenshot(page, "exam-path-desktop");
  await page.getByRole("link", { name: "Jalur", exact: true }).click();
  await page.getByRole("button", { name: "IELTS", exact: true }).click();
  await expect(page.locator("[data-course-id]")).toHaveCount(2);
  await expect(
    page.getByRole("heading", { name: "IELTS General Training", exact: true }),
  ).toBeVisible();
  await select(page, "ielts-general-training");
  expect(
    (await (await page.request.get("/api/dashboard")).json()).completedLessons,
  ).toBe(0);
  expect(errors).toEqual([]);
});

async function finishUI(page) {
  await expect(page).toHaveURL(/\/session\//);
  const id = page.url().split("/session/")[1];
  for (let i = 0; i < 20; i++) {
    const response = await page.request.get(`/api/attempts/${id}`);
    expect(response.status()).toBe(200);
    const s = await response.json();
    if (s.completed) break;
    const q = examCourses
      .flatMap((c) => c.lessons)
      .find((l) => l.id === s.lessonId)
      .questions.find((q) => q.id === s.question.id);
    await expect(page.locator(".prompt-bubble")).toHaveText(s.question.source);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (q.kind === "choice")
      await page
        .getByRole("button", { name: q.accepted[0], exact: true })
        .click();
    else if (q.kind === "arrange") {
      for (const token of q.accepted[0].split(/\s+/))
        await page
          .getByRole("button", { name: token, exact: true })
          .first()
          .click();
    } else {
      const input = page.getByRole("textbox", { name: /^Jawabanmu(?:\s|$)/ });
      if (q.answerPolicy) {
        await input.fill(
          Array(q.answerPolicy.maxWords + 1)
            .fill("extra")
            .join(" "),
        );
        await expect(
          page.getByRole("button", { name: "PERIKSA", exact: true }),
        ).toBeDisabled();
        await expect(page.getByTestId("answer-policy")).toContainText(
          `Maksimal ${q.answerPolicy.maxWords} kata`,
        );
      }
      await input.fill(q.accepted[0]);
    }
    await page.getByRole("button", { name: "PERIKSA", exact: true }).click();
    await expect(page.getByTestId("feedback")).toContainText("Tepat sekali!");
    await page.getByRole("button", { name: "LANJUT", exact: true }).click();
  }
  await expect(
    page.getByRole("heading", { name: "Pelajaran tuntas!", exact: true }),
  ).toBeVisible();
  return id;
}
async function completeFirstAPI(page, cid) {
  const c = examCourses.find((c) => c.id === cid),
    l = c.lessons[0];
  const started = await page.request.post(`/api/lessons/${l.id}/start`, {
    data: { mode: "learn" },
  });
  expect(started.status()).toBe(201);
  const s = await started.json();
  for (let i = 0; i < l.questions.length; i++) {
    const q = l.questions[i];
    const r = await page.request.post(`/api/attempts/${s.id}/answer`, {
      data: {
        step: i,
        answer:
          q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0],
        requestId: randomUUID(),
      },
    });
    expect(r.status()).toBe(200);
    expect((await r.json()).correct).toBe(true);
  }
  expect(
    (await (await page.request.get(`/api/attempts/${s.id}`)).json()).completed,
  ).toBe(true);
}
async function assertReadableStimuli(page) {
  const result = await page.locator(".stimulus-body").evaluateAll((nodes) =>
    nodes.map((el) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      const box = el.getBoundingClientRect();
      return (
        [...r.getClientRects()].every(
          (x) => x.left >= box.left - 1 && x.right <= box.right + 1,
        ) && el.scrollHeight <= el.clientHeight + 1
      );
    }),
  );
  expect(result.length).toBeGreaterThan(0);
  expect(result.every(Boolean)).toBe(true);
}

test("desktop grammar completion and two-document reading preserve separate course progress", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await register(page);
  await select(page, "itp-level-1");
  await page
    .getByRole("button", { name: "Mulai Jebakan kata terdekat", exact: true })
    .click();
  await finishUI(page);
  await expect(
    page.getByText("Akurasi latihan bukan skor ujian atau prediksi band."),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "KEMBALI KE JALUR", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Mulai Bukti sebelum kesimpulan",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Jalur", exact: true }).click();
  await completeFirstAPI(page, "toeic-lr");
  await select(page, "toeic-lr");
  await page
    .getByRole("button", { name: "Mulai Rapat pindah ruangan", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Email dari koordinator", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Notice alokasi ruangan", exact: true }),
  ).toBeVisible();
  await assertReadableStimuli(page);
  await screenshot(page, "toeic-two-documents");
  await page.reload();
  await expect(
    page.getByRole("region", { name: "Email dari koordinator", exact: true }),
  ).toBeVisible();
  await finishUI(page);
  const d = await (await page.request.get("/api/dashboard")).json();
  expect(d.completedLessons).toBe(2);
  expect(d.allCompletedLessons).toBe(3);
  expect(d.user.xp).toBe(60);
  expect(errors).toEqual([]);
});
test.describe("exam mobile touch", () => {
  test.use({ hasTouch: true, isMobile: true });
  test("General Training and Academic have distinct readable lessons and constrained answers at320px", async ({
    page,
  }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 320, height: 844 });
    await register(page);
    await page.getByRole("button", { name: "IELTS", exact: true }).tap();
    await screenshot(page, "ielts-branches-mobile");
    await page
      .getByRole("button", {
        name: "Belajar IELTS General Training",
        exact: true,
      })
      .tap();
    await page
      .getByRole("button", { name: "Mulai Hari pertama relawan", exact: true })
      .tap();
    await expect(
      page.getByRole("region", {
        name: "Community kitchen: volunteer notice",
        exact: true,
      }),
    ).toBeVisible();
    await assertReadableStimuli(page);
    await screenshot(page, "ielts-reading-mobile");
    await finishUI(page);
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Pelajaran tuntas!", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "KEMBALI KE JALUR", exact: true })
      .tap();
    await page.getByRole("link", { name: "Jalur", exact: true }).tap();
    await page.getByRole("button", { name: "IELTS", exact: true }).tap();
    await select(page, "ielts-academic");
    await expect(
      page.getByRole("button", {
        name: "Terkunci: Temuan bukan janji",
        exact: true,
      }),
    ).toBeDisabled();
    await page
      .getByRole("button", { name: "Mulai Detektif perpustakaan", exact: true })
      .tap();
    await expect(
      page.getByRole("region", {
        name: "Harbor Library: pilot report",
        exact: true,
      }),
    ).toBeVisible();
    await finishUI(page);
    expect(
      (await (await page.request.get("/api/me")).json()).user.activeCourseId,
    ).toBe("ielts-academic");
    expect(errors).toEqual([]);
  });
});
test("iBT contextual arrangements and short answers complete; ITP Level2 remains independent", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await register(page);
  await completeFirstAPI(page, "ibt-current-2026");
  await select(page, "ibt-current-2026");
  await page
    .getByRole("button", {
      name: "Mulai Respons yang tepat konteks",
      exact: true,
    })
    .click();
  await finishUI(page);
  await page
    .getByRole("button", { name: "KEMBALI KE JALUR", exact: true })
    .click();
  await page.reload();
  expect(
    (await (await page.request.get("/api/dashboard")).json()).completedLessons,
  ).toBe(2);
  await page.getByRole("link", { name: "Jalur", exact: true }).click();
  await select(page, "itp-level-2");
  await expect(
    page.getByRole("button", {
      name: "Terkunci: Undangan klub buku",
      exact: true,
    }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Mulai Siapa melakukan apa?", exact: true })
    .click();
  await finishUI(page);
  expect(errors).toEqual([]);
});
