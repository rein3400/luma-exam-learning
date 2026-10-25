import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { mkdirSync, rmSync } from "node:fs";
import { createApp } from "../server/app.js";
import { lessons } from "../server/content.js";
async function account(c, name = "Ayu") {
  const a = request.agent(c.app);
  const r = await a.post("/api/auth/register").send({
    name,
    email: `${randomUUID()}@example.test`,
    password: "Synthetic-passphrase!",
  });
  assert.equal(r.status, 201);
  return a;
}
function answerFor(question) {
  const q = lessons
    .flatMap((l) => l.questions)
    .find((q) => q.id === question.id);
  return q.kind === "arrange" ? q.accepted[0].split(" ") : q.accepted[0];
}
async function start(a, id = "u1-l1", mode = "learn") {
  const r = await a.post(`/api/lessons/${id}/start`).send({ mode });
  assert.equal(r.status, 201);
  return r.body;
}
async function finish(a, attempt) {
  let s = attempt;
  for (let i = 0; i < 30 && !s.completed; i++) {
    const r = await a.post(`/api/attempts/${s.id}/answer`).send({
      step: s.step,
      answer: answerFor(s.question),
      requestId: randomUUID(),
    });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    s = (await a.get(`/api/attempts/${s.id}`)).body;
  }
  assert.equal(s.completed, true);
  return s.result;
}

test("learning is authoritative, resumable, isolated, idempotent and unlocks after completion", async () => {
  const c = createApp({ dbPath: ":memory:" });
  try {
    const a = await account(c),
      b = await account(c, "Budi");
    assert.equal((await a.get("/api/dashboard")).status, 200);
    assert.equal(
      (await a.post("/api/lessons/u1-l2/start").send({ mode: "learn" })).status,
      403,
    );
    const s = await start(a);
    assert.equal((await start(a)).id, s.id);
    assert.equal(s.question.accepted, undefined);
    assert.equal((await b.get(`/api/attempts/${s.id}`)).status, 404);
    assert.equal(
      (
        await b
          .post(`/api/attempts/${s.id}/answer`)
          .send({ step: 0, answer: "x", requestId: randomUUID() })
      ).status,
      404,
    );
    const body = {
      step: s.step,
      answer: "jawaban salah",
      requestId: randomUUID(),
    };
    const wrong = await a.post(`/api/attempts/${s.id}/answer`).send(body);
    assert.equal(wrong.status, 200);
    assert.equal(wrong.body.correct, false);
    assert.equal(wrong.body.hearts, 4);
    const replay = await a.post(`/api/attempts/${s.id}/answer`).send(body);
    assert.deepEqual(replay.body, wrong.body);
    assert.equal(
      (
        await a
          .post(`/api/attempts/${s.id}/answer`)
          .send({ ...body, answer: "different" })
      ).status,
      409,
    );
    assert.equal(
      (
        await a
          .post(`/api/attempts/${s.id}/answer`)
          .send({ ...body, requestId: randomUUID() })
      ).status,
      409,
    );
    const resumed = (await a.get(`/api/attempts/${s.id}`)).body;
    assert.equal(resumed.step, 1);
    const done = await finish(a, resumed);
    assert.equal(done.xpAwarded, 20);
    assert.equal(done.accuracy, 86);
    const dash = (await a.get("/api/dashboard")).body;
    assert.equal(dash.user.xp, 20);
    assert.equal(dash.user.hearts, 4);
    assert.equal(dash.completedLessons, 1);
    assert.equal(dash.units[0].lessons[1].status, "current");
    assert.equal((await b.get("/api/dashboard")).body.user.xp, 0);
  } finally {
    c.close();
  }
});
test("empty hearts block learning but practice restores one without awarding XP", async () => {
  const c = createApp({ dbPath: ":memory:" });
  try {
    const a = await account(c);
    let s = await start(a);
    for (let i = 0; i < 5; i++) {
      assert.equal(
        (
          await a.post(`/api/attempts/${s.id}/answer`).send({
            step: s.step,
            answer: s.question.kind === "arrange" ? [] : "salah",
            requestId: randomUUID(),
          })
        ).status,
        200,
      );
      s = (await a.get(`/api/attempts/${s.id}`)).body;
    }
    assert.equal(s.hearts, 0);
    const blocked = await a.post(`/api/attempts/${s.id}/answer`).send({
      step: s.step,
      answer: answerFor(s.question),
      requestId: randomUUID(),
    });
    assert.equal(blocked.status, 409);
    assert.equal(blocked.body.code, "NO_HEARTS");
    const practice = await start(a, "u1-l1", "practice");
    const result = await finish(a, practice);
    assert.equal(result.hearts, 1);
    assert.equal(result.xpAwarded, 0);
    assert.equal((await a.get("/api/dashboard")).body.completedLessons, 0);
  } finally {
    c.close();
  }
});
test("daily reward limits and WIB streak boundaries use persisted server state", async () => {
  let time = Date.parse("2026-10-23T16:59:59Z");
  const c = createApp({ dbPath: ":memory:", now: () => time });
  try {
    const a = await account(c);
    assert.equal((await finish(a, await start(a))).xpAwarded, 20);
    assert.equal((await finish(a, await start(a))).xpAwarded, 0);
    assert.equal((await a.get("/api/dashboard")).body.user.streak, 1);
    time += 2000;
    const next = await finish(a, await start(a));
    assert.equal(next.xpAwarded, 5);
    assert.equal(next.streak, 2);
    time += 3 * 24 * 60 * 60 * 1000;
    assert.equal((await a.get("/api/dashboard")).body.user.streak, 0);
    assert.equal((await finish(a, await start(a))).streak, 1);
    assert.equal((await a.get("/api/dashboard")).body.user.xp, 30);
  } finally {
    c.close();
  }
});
test("database reopen preserves account session and completed progress", async () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const file = `tests/.tmp/${randomUUID()}.sqlite`;
  let c = createApp({ dbPath: file });
  try {
    const a = request.agent(c.app);
    const registration = await a.post("/api/auth/register").send({
      name: "Restart",
      email: `restart-${randomUUID()}@example.test`,
      password: "Synthetic-passphrase!",
    });
    assert.equal(registration.status, 201);
    const cookie = registration.headers["set-cookie"][0].split(";")[0];
    await finish(a, await start(a));
    const id = (await a.get("/api/me")).body.user.id;
    c.close();
    c = null;
    const reopened = createApp({ dbPath: file });
    try {
      assert.equal(
        reopened.db.prepare("SELECT xp FROM users WHERE id=?").get(id).xp,
        20,
      );
      assert.equal(
        reopened.db
          .prepare("SELECT count(*) n FROM lesson_progress WHERE user_id=?")
          .get(id).n,
        1,
      );
      const restored = await request(reopened.app)
        .get("/api/dashboard")
        .set("Cookie", cookie);
      assert.equal(restored.status, 200);
      assert.equal(restored.body.user.id, id);
      assert.equal(restored.body.user.xp, 20);
      assert.equal(restored.body.completedLessons, 1);
    } finally {
      reopened.close();
    }
  } finally {
    c?.close();
    for (const suffix of ["", "-wal", "-shm"])
      rmSync(file + suffix, { force: true });
  }
});
