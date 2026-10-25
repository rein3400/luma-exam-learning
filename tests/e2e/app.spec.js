import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { lessons } from "../../server/content.js";
const secret = () => `Test-${randomUUID()}!`;
const screenshotDir = process.env.E2E_SHOTS || "qa/v2/legacy-screenshots";
async function register(page, name = "Rani", viaUI = false) {
  const data = {
    name,
    email: `ui-${randomUUID()}@example.test`,
    password: secret(),
  };
  if (viaUI) {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Mulai cerita barumu." }),
    ).toBeVisible();
    await page.getByLabel("Nama panggilan").fill(name);
    await page.getByLabel("Email", { exact: true }).fill(data.email);
    await page.getByLabel("Kata sandi", { exact: true }).fill(data.password);
    await page.getByRole("button", { name: "BUAT AKUN", exact: true }).click();
  } else {
    const r = await page.request.post("/api/auth/register", { data });
    expect(r.status()).toBe(201);
    await page.goto("/#/learn");
    await page.reload();
  }
  await expect(
    page.getByRole("heading", { name: "Pilih tujuan belajarmu", exact: true }),
  ).toBeVisible();
  await page.getByText("Prototipe awal A1", { exact: true }).click();
  await page
    .getByRole("button", { name: "Buka prototipe A1", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Halo, dunia!", exact: true }),
  ).toBeVisible();
  return data;
}
async function shot(page, name) {
  mkdirSync(screenshotDir, { recursive: true });
  await page.screenshot({
    path: `${screenshotDir}/${name}.png`,
    fullPage: true,
  });
  if (name.endsWith("-path"))
    await page.screenshot({
      path: `${screenshotDir}/${name}-preview.png`,
      fullPage: false,
    });
}
async function answerUI(page, state) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const q = lessons
    .flatMap((l) => l.questions)
    .find((x) => x.id === state.question.id);
  if (q.kind === "choice")
    await page
      .getByRole("button", { name: q.accepted[0], exact: true })
      .click();
  else if (q.kind === "arrange") {
    for (const token of q.accepted[0].split(" "))
      await page
        .getByRole("button", { name: token, exact: true })
        .first()
        .click();
  } else await page.getByLabel("Jawabanmu").fill(q.accepted[0]);
  await page.getByRole("button", { name: "PERIKSA", exact: true }).click();
  await expect(page.getByTestId("feedback")).toBeVisible();
  await page.getByRole("button", { name: "LANJUT", exact: true }).click();
}
async function finishUI(page) {
  await expect(page).toHaveURL(/\/session\//);
  const id = page.url().split("/session/")[1];
  for (let i = 0; i < 20; i++) {
    const s = await (await page.request.get(`/api/attempts/${id}`)).json();
    if (s.completed) break;
    await expect(
      page.getByRole("heading", { name: s.question.prompt, exact: true }),
    ).toBeVisible();
    await answerUI(page, s);
  }
  await expect(
    page.getByRole("heading", { name: "Pelajaran tuntas!" }),
  ).toBeVisible();
  return id;
}

test("desktop real register, wrong answer, three challenge types, resume, completion, logout and login", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  const data = await register(page, "Rani", true);
  expect(
    await page.evaluate(() =>
      [...document.styleSheets].some((s) => s.cssRules.length > 0),
    ),
  ).toBe(true);
  await shot(page, "desktop-path");
  await page.getByRole("button", { name: "Panduan unit 1" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "SIAP BELAJAR" }).click();
  await page
    .getByRole("button", { name: "Mulai Salam pertama", exact: true })
    .click();
  await expect(page).toHaveURL(/\/session\//);
  const id = page.url().split("/session/")[1],
    s = await (await page.request.get(`/api/attempts/${id}`)).json();
  const q = lessons[0].questions[0];
  const wrong = q.options.find((x) => x !== q.accepted[0]);
  await page.getByRole("button", { name: wrong, exact: true }).click();
  await page
    .getByRole("button", { name: "PERIKSA", exact: true })
    .press("Enter");
  await expect(page.getByText("Belum tepat, nggak apa-apa.")).toBeVisible();
  await shot(page, "lesson-feedback");
  expect(
    (await (await page.request.get("/api/dashboard")).json()).user.hearts,
  ).toBe(4);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Susun kalimat ini" }),
  ).toBeVisible();
  await shot(page, "lesson-arrange");
  await finishUI(page);
  await shot(page, "lesson-complete");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Pelajaran tuntas!" }),
  ).toBeVisible();
  expect(
    (await (await page.request.get("/api/dashboard")).json()).user.xp,
  ).toBe(20);
  await page.getByRole("button", { name: "KEMBALI KE JALUR" }).click();
  await expect(
    page.getByRole("button", { name: "Mulai Aku dan kamu", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Profil", exact: true }).click();
  await page.getByRole("button", { name: "KELUAR DARI AKUN" }).click();
  await expect(
    page.getByRole("heading", { name: "Mulai cerita barumu." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "SUDAH PUNYA AKUN?" }).click();
  await page.getByLabel("Email", { exact: true }).fill(data.email);
  await page.getByLabel("Kata sandi", { exact: true }).fill(data.password);
  await page.getByRole("button", { name: "MASUK", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Mulai Aku dan kamu", exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test.describe("touch mobile", () => {
  test.use({ hasTouch: true, isMobile: true });
  test("mobile practice, real profile save, persistence and no horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await register(page, "Nadia");
    await shot(page, "mobile-path");
    await page.setViewportSize({ width: 320, height: 844 });
    await page.getByRole("link", { name: "Latihan", exact: true }).tap();
    await page
      .getByRole("button", { name: "Latihan Salam pertama", exact: true })
      .tap();
    await finishUI(page);
    expect(
      (await (await page.request.get("/api/dashboard")).json()).user.xp,
    ).toBe(0);
    await page.getByRole("button", { name: "KEMBALI KE JALUR" }).click();
    await page.getByRole("link", { name: "Profil", exact: true }).click();
    await page.getByLabel("Nama panggilan").fill("Nadia Baru");
    await page.getByRole("button", { name: "30 XP", exact: true }).click();
    await page.getByRole("button", { name: "SIMPAN PERUBAHAN" }).click();
    await expect(page.getByText("Profil tersimpan.")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Nama panggilan")).toHaveValue("Nadia Baru");
    expect(
      (await (await page.request.get("/api/me")).json()).user.dailyGoal,
    ).toBe(30);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await shot(page, "mobile-profile");
  });
});
test("zero-heart recovery exposes failed start then retries the actual practice and resumes learning", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await register(page, "Dita");
  let s = await (
    await page.request.post("/api/lessons/u1-l1/start", {
      data: { mode: "learn" },
    })
  ).json();
  const learnId = s.id;
  for (let i = 0; i < 5; i++) {
    const r = await page.request.post(`/api/attempts/${s.id}/answer`, {
      data: {
        step: s.step,
        answer: s.question.kind === "arrange" ? [] : "salah",
        requestId: randomUUID(),
      },
    });
    expect(r.status()).toBe(200);
    s = await (await page.request.get(`/api/attempts/${s.id}`)).json();
  }
  await page.goto(`/#/session/${learnId}`);
  await expect(
    page.getByRole("heading", { name: /Hatimu habis/ }),
  ).toBeVisible();
  await page.route(
    "**/api/lessons/u1-l1/start",
    (r) => r.abort("internetdisconnected"),
    { times: 1 },
  );
  await page.getByRole("button", { name: "PULIHKAN SATU HATI" }).click();
  await expect(page.getByRole("alert")).toContainText("Koneksi terputus");
  await page.getByRole("button", { name: "PULIHKAN SATU HATI" }).click();
  await expect(
    page.getByRole("heading", { name: "Pilih arti yang tepat" }),
  ).toBeVisible();
  await finishUI(page);
  expect(
    (await (await page.request.get("/api/dashboard")).json()).user.hearts,
  ).toBe(1);
  await page.getByRole("button", { name: "KEMBALI KE JALUR" }).click();
  await page
    .getByRole("button", { name: "Mulai Salam pertama", exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(learnId));
});
test("lost server acknowledgement retries same submission without spending a second heart", async ({
  page,
}) => {
  await register(page, "Maya");
  await page
    .getByRole("button", { name: "Mulai Salam pertama", exact: true })
    .click();
  await expect(page).toHaveURL(/\/session\//);
  await page.getByRole("button", { name: "Saya Rani", exact: true }).click();
  let forwarded = false;
  await page.route(
    "**/api/attempts/*/answer",
    async (r) => {
      const response = await r.fetch();
      expect(response.status()).toBe(200);
      forwarded = true;
      await r.abort("connectionreset");
    },
    { times: 1 },
  );
  await page.getByRole("button", { name: "PERIKSA", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("belum terkonfirmasi");
  expect(forwarded).toBe(true);
  expect(
    (await (await page.request.get("/api/dashboard")).json()).user.hearts,
  ).toBe(4);
  await page
    .getByRole("button", { name: "COBA KIRIM LAGI", exact: true })
    .click();
  await expect(page.getByTestId("feedback")).toContainText("Belum tepat");
  expect(
    (await (await page.request.get("/api/dashboard")).json()).user.hearts,
  ).toBe(4);
});
test("tablet collapsed navigation retains accessible names", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await register(page, "Sari");
  await expect(
    page.getByRole("link", { name: "Latihan", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Latihan", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Ulangi. Pahami. Kuasai." }),
  ).toBeVisible();
});

test("real failed login and controlled network failure show recoverable feedback", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "SUDAH PUNYA AKUN?" }).click();
  await page.getByLabel("Email", { exact: true }).fill("missing@example.test");
  await page.getByLabel("Kata sandi", { exact: true }).fill(secret());
  await page.getByRole("button", { name: "MASUK", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Email atau kata sandi tidak cocok",
  );
  await register(page, "Tara");
  await page.route("**/api/dashboard", (r) => r.abort("internetdisconnected"));
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("Koneksi terputus");
  await page.unroute("**/api/dashboard");
  await page.getByRole("button", { name: "COBA LAGI" }).click();
  await expect(
    page.getByRole("heading", { name: "Halo, dunia!", exact: true }),
  ).toBeVisible();
});
