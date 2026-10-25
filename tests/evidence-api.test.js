import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { createApp } from "../server/app.js";
import { examCourses } from "../server/catalog.js";
const course = examCourses.find((c) => c.id === "toeic-lr");
async function account(app) {
  const a = request.agent(app);
  const r = await a
    .post("/api/auth/register")
    .send({
      name: "Evidence Learner",
      email: `evidence-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    });
  assert.equal(r.status, 201);
  return { a, cookie: r.headers["set-cookie"][0].split(";")[0] };
}
async function start(a, id) {
  const r = await a.post(`/api/lessons/${id}/start`).send({ mode: "learn" });
  assert.equal(r.status, 201);
  return r.body;
}
async function finish(a, id, lesson) {
  for (let i = 0; i < 20; i++) {
    const r = await a.get(`/api/attempts/${id}`);
    assert.equal(r.status, 200);
    const s = r.body;
    if (s.completed) return s;
    const q = lesson.questions.find((q) => q.id === s.question.id);
    assert.ok(q);
    const answer =
      q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0];
    const answered = await a
      .post(`/api/attempts/${id}/answer`)
      .send({ step: s.step, answer, requestId: randomUUID() });
    assert.equal(answered.status, 200);
    assert.equal(answered.body.correct, true, q.id);
  }
  assert.fail("Attempt did not complete within the bound");
}

test("real evidence receipts show the captured quote and preserve replay, ownership and restart state", async () => {
  const tmp = resolve("tests/.tmp");
  mkdirSync(tmp, { recursive: true });
  const dir = mkdtempSync(join(tmp, "evidence-api-"));
  const dbPath = join(dir, "learning.sqlite");
  let c = createApp({ dbPath });
  const lesson = course.lessons.find((l) => l.id === "toeic-lr-v1-u2-l1");
  assert.ok(lesson);
  const original = structuredClone(lesson),
    first = lesson.questions[0];
  const selected = first.stimuli
    .flatMap((s) => s.sentences)
    .find((s) => s.id === first.accepted[0]);
  const textBefore = selected.text,
    keysBefore = first.accepted;
  try {
    let { a, cookie } = await account(c.app);
    const other = await account(c.app);
    assert.equal(
      (await a.post("/api/courses/toeic-lr/select").send({})).status,
      200,
    );
    assert.equal(
      (await a.post(`/api/lessons/${lesson.id}/start`).send({ mode: "learn" }))
        .status,
      403,
    );
    for (const l of course.lessons.slice(0, 2)) {
      const s = await start(a, l.id);
      await finish(a, s.id, l);
    }
    const s = await start(a, lesson.id);
    assert.equal(s.question.kind, "evidence");
    assert.equal(s.question.accepted, undefined);
    assert.equal(s.question.explanation, undefined);
    assert.ok(!JSON.stringify(s).includes("lessonSnapshot"));
    assert.equal(s.question.stimuli.flatMap((x) => x.sentences).length, 6);
    assert.equal((await other.a.get(`/api/attempts/${s.id}`)).status, 404);
    assert.equal(
      (
        await other.a
          .post(`/api/attempts/${s.id}/answer`)
          .send({ step: 0, answer: first.options[0], requestId: randomUUID() })
      ).status,
      404,
    );
    // A later catalog edit must not alter this attempt's evidence/key/display.
    first.accepted = [first.options[0]];
    selected.text = "A changed source sentence after this attempt began.";
    const payload = {
      step: 0,
      answer: original.questions[0].options[0],
      requestId: randomUUID(),
    };
    const wrong = await a.post(`/api/attempts/${s.id}/answer`).send(payload);
    assert.equal(wrong.status, 200);
    assert.equal(wrong.body.correct, false);
    assert.equal(wrong.body.hearts, 4);
    assert.equal(
      wrong.body.correctAnswer,
      "For the 12:00 collection, labels must reach the dispatch desk by 11:00.",
    );
    const replay = await a.post(`/api/attempts/${s.id}/answer`).send(payload);
    assert.equal(replay.status, 200);
    assert.deepEqual(replay.body, wrong.body);
    assert.equal((await a.get("/api/me")).body.user.hearts, 4);
    c.close();
    c = null;
    c = createApp({ dbPath });
    a = request.agent(c.app);
    a.set("Cookie", cookie);
    const resumed = await a.get(`/api/attempts/${s.id}`);
    assert.equal(resumed.status, 200);
    assert.equal(resumed.body.step, 1);
    const result = await finish(a, s.id, original);
    assert.equal(result.result.xpAwarded, 20);
    assert.equal(result.result.hearts, 4);
    const dash = await a.get("/api/dashboard");
    assert.equal(dash.status, 200);
    assert.equal(dash.body.completedLessons, 3);
    assert.equal(dash.body.user.xp, 60);
    assert.equal(dash.body.units[1].lessons[1].status, "current");
    const untouched = await request(c.app)
      .get("/api/dashboard")
      .set("Cookie", other.cookie);
    assert.equal(untouched.status, 200);
    assert.equal(untouched.body.user.xp, 0);
    assert.equal(untouched.body.allCompletedLessons, 0);
  } finally {
    first.accepted = keysBefore;
    selected.text = textBefore;
    c?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
