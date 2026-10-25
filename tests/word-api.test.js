import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { createApp } from "../server/app.js";
import { examCourses } from "../server/catalog.js";
async function account(app) {
  const a = request.agent(app);
  const r = await a
    .post("/api/auth/register")
    .send({
      name: "Word learner",
      email: `word-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    });
  assert.equal(r.status, 201);
  a.cookie = r.headers["set-cookie"][0].split(";")[0];
  return a;
}
async function start(a, l) {
  const r = await a.post(`/api/lessons/${l.id}/start`).send({ mode: "learn" });
  assert.equal(r.status, 201);
  return r.body;
}
async function finish(a, s, lesson) {
  for (let i = 0; i < 15 && !s.completed; i++) {
    const q = lesson.questions.find((q) => q.id === s.question.id);
    const r = await a
      .post(`/api/attempts/${s.id}/answer`)
      .send({
        step: s.step,
        answer:
          q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0],
        requestId: randomUUID(),
      });
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, true);
    s = (await a.get(`/api/attempts/${s.id}`)).body;
  }
  assert.equal(s.completed, true);
}
test("word API keeps cues and keys snapshotted through wrong replay, ownership and reopen", async () => {
  const tmp = resolve("tests/.tmp");
  mkdirSync(tmp, { recursive: true });
  const dir = mkdtempSync(join(tmp, "word-api-")),
    dbPath = join(dir, "data.sqlite");
  let c;
  const course = examCourses.find((c) => c.id === "ibt-current-2026"),
    lesson = course.lessons[2],
    captured = structuredClone(lesson),
    q = lesson.questions[0],
    original = structuredClone(q);
  try {
    c = createApp({ dbPath });
    let a = await account(c.app),
      b = await account(c.app);
    const cookie = a.cookie;
    await a.post("/api/courses/ibt-current-2026/select").send({});
    for (const l of course.lessons.slice(0, 2))
      await finish(a, await start(a, l), l);
    const s = await start(a, lesson);
    assert.equal(s.question.kind, "word");
    assert.deepEqual(s.question.completion, {
      prefix: "stu",
      missingLetters: 2,
    });
    assert.equal(s.question.accepted, undefined);
    assert.ok(!JSON.stringify(s).includes("lessonSnapshot"));
    q.completion = { prefix: "wor", missingLetters: 2 };
    q.accepted = ["world"];
    q.source = "Changed context {{word}}.";
    q.explanation = "Changed explanation";
    let read = await a.get(`/api/attempts/${s.id}`);
    assert.equal(read.body.question.source, original.source);
    assert.deepEqual(read.body.question.completion, original.completion);
    assert.equal((await b.get(`/api/attempts/${s.id}`)).status, 404);
    const body = { step: 0, answer: "stuzz", requestId: randomUUID() };
    assert.equal(
      (await b.post(`/api/attempts/${s.id}/answer`).send(body)).status,
      404,
    );
    const wrong = await a.post(`/api/attempts/${s.id}/answer`).send(body);
    assert.equal(wrong.status, 200);
    assert.equal(wrong.body.correct, false);
    assert.equal(wrong.body.correctAnswer, "study");
    assert.equal(wrong.body.explanation, original.explanation);
    assert.equal(wrong.body.hearts, 4);
    const replay = await a.post(`/api/attempts/${s.id}/answer`).send(body);
    assert.deepEqual(replay.body, wrong.body);
    assert.equal(
      (
        await a
          .post(`/api/attempts/${s.id}/answer`)
          .send({ ...body, answer: "study" })
      ).status,
      409,
    );
    c.close();
    c = null;
    c = createApp({ dbPath });
    a = request.agent(c.app).set("Cookie", cookie);
    read = await a.get(`/api/attempts/${s.id}`);
    assert.equal(read.body.step, 1);
    assert.equal(read.body.hearts, 4);
    await finish(a, read.body, captured);
    const d = (await a.get("/api/dashboard")).body;
    assert.equal(d.completedLessons, 3);
    assert.equal(d.user.xp, 60);
    assert.equal(d.user.hearts, 4);
    assert.equal(d.units[1].lessons[1].status, "current");
  } finally {
    Object.assign(q, original);
    c?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
