import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { createApp } from "../server/app.js";
import { examCourses } from "../server/catalog.js";
import { copyPreviousRuntime } from "./helpers/previous-runtime.js";
async function begin(a, l) {
  const r = await a.post(`/api/lessons/${l.id}/start`).send({ mode: "learn" });
  assert.equal(r.status, 201);
  return r.body;
}
async function finish(a, s, l) {
  for (let i = 0; i < 12 && !s.completed; i++) {
    const q = l.questions.find((q) => q.id === s.question.id);
    const r = await a.post(`/api/attempts/${s.id}/answer`).send({
      step: s.step,
      answer: q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0],
      requestId: randomUUID(),
    });
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, true);
    s = (await a.get(`/api/attempts/${s.id}`)).body;
  }
  assert.equal(s.completed, true);
}
test("actual v1.4 iBT runtime progress and arrangement snapshot upgrade into word lessons", async () => {
  const root = resolve("."),
    tmp = join(root, "tests/.tmp");
  mkdirSync(tmp, { recursive: true });
  const dir = mkdtempSync(join(tmp, "ibt-runtime-upgrade-"));
  let old, current;
  try {
    copyPreviousRuntime(dir);
    cpSync(join(root, "content/exams"), join(dir, "content/exams"), {
      recursive: true,
    });
    cpSync(
      join(root, "tests/fixtures/published-exams-v1.4"),
      join(dir, "content/exams/packs"),
      { recursive: true },
    );
    const before = await import(pathToFileURL(join(dir, "server/app.js")).href),
      oldCatalog = await import(
        pathToFileURL(join(dir, "server/catalog.js")).href
      ),
      prior = oldCatalog.examCourses.find((c) => c.id === "ibt-current-2026");
    assert.equal(prior.lessons.length, 2);
    const dbPath = join(dir, "upgrade.sqlite");
    old = before.createApp({ dbPath });
    let a = request.agent(old.app);
    const reg = await a.post("/api/auth/register").send({
      name: "Returning iBT learner",
      email: `ibt-upgrade-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    });
    assert.equal(reg.status, 201);
    const cookie = reg.headers["set-cookie"][0].split(";")[0];
    await a.post("/api/courses/ibt-current-2026/select").send({});
    await finish(a, await begin(a, prior.lessons[0]), prior.lessons[0]);
    const suspended = await begin(a, prior.lessons[1]);
    const first = prior.lessons[1].questions[0];
    assert.equal(first.kind, "arrange");
    const answer = await a.post(`/api/attempts/${suspended.id}/answer`).send({
      step: 0,
      answer: first.accepted[0].split(/\s+/),
      requestId: randomUUID(),
    });
    assert.equal(answer.status, 200);
    assert.equal(answer.body.correct, true);
    old.close();
    old = null;
    current = createApp({ dbPath });
    a = request.agent(current.app).set("Cookie", cookie);
    let d = (await a.get("/api/dashboard")).body;
    assert.equal(d.totalLessons, 8);
    assert.equal(d.completedLessons, 1);
    assert.equal(d.units[1].lessons[0].status, "locked");
    const resumed = (await a.get(`/api/attempts/${suspended.id}`)).body;
    assert.equal(resumed.step, 1);
    assert.equal(resumed.question.source, prior.lessons[1].questions[1].source);
    await finish(a, resumed, prior.lessons[1]);
    const expanded = examCourses.find((c) => c.id === "ibt-current-2026");
    const words = await begin(a, expanded.lessons[2]);
    assert.deepEqual(words.question.completion, {
      prefix: "stu",
      missingLetters: 2,
    });
    await finish(a, words, expanded.lessons[2]);
    current.close();
    current = null;
    current = createApp({ dbPath });
    a = request.agent(current.app).set("Cookie", cookie);
    d = (await a.get("/api/dashboard")).body;
    assert.equal(d.course.id, "ibt-current-2026");
    assert.equal(d.completedLessons, 3);
    assert.equal(d.user.xp, 60);
    assert.equal(d.units[1].lessons[1].status, "current");
    await a.post("/api/courses/itp-level-1/select").send({});
    d = (await a.get("/api/dashboard")).body;
    assert.equal(d.completedLessons, 0);
    assert.equal(d.units[1].lessons[0].status, "locked");
    assert.equal(d.user.xp, 60);
  } finally {
    old?.close();
    current?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
