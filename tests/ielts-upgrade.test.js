import test from "node:test";
import { copyPreviousRuntime } from "./helpers/previous-runtime.js";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createApp } from "../server/app.js";
import { examCourses } from "../server/catalog.js";
async function begin(a, l) {
  const r = await a.post(`/api/lessons/${l.id}/start`).send({ mode: "learn" });
  assert.equal(r.status, 201);
  return r.body;
}
async function finish(a, s, l) {
  for (let i = s.step; i < l.questions.length; i++) {
    const q = l.questions[i];
    const r = await a
      .post(`/api/attempts/${s.id}/answer`)
      .send({ step: i, answer: q.accepted[0], requestId: randomUUID() });
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, true);
  }
  assert.equal((await a.get(`/api/attempts/${s.id}`)).body.completed, true);
}
test("nonempty published IELTS progress and an active snapshot survive expanded content and database reopen", async () => {
  const root = resolve("."),
    tmp = join(root, "tests/.tmp");
  mkdirSync(tmp, { recursive: true });
  const dir = mkdtempSync(join(tmp, "ielts-upgrade-"));
  let oldApp, current;
  try {
    // Run the actual archived backend, not current code pretending to be an older release.
    assert.ok(
      copyPreviousRuntime(dir).serverAlsoByteIdenticalTo.includes("1.2.0"),
    );
    cpSync(join(root, "content/exams"), join(dir, "content/exams"), {
      recursive: true,
    });
    for (const name of readdirSync(
      join(root, "tests/fixtures/published-exams-v1.2"),
    ))
      cpSync(
        join(root, "tests/fixtures/published-exams-v1.2", name),
        join(dir, "content/exams/packs", name),
      );
    const previous = await import(
      pathToFileURL(join(dir, "server/app.js")).href
    );
    const previousCatalog = await import(
      pathToFileURL(join(dir, "server/catalog.js")).href
    );
    const oldA = previousCatalog.examCourses.find(
        (c) => c.id === "ielts-academic",
      ),
      oldG = previousCatalog.examCourses.find(
        (c) => c.id === "ielts-general-training",
      );
    assert.equal(oldA.lessons.length, 2);
    assert.equal(oldG.lessons.length, 2);
    const dbPath = join(dir, "upgrade.sqlite");
    oldApp = previous.createApp({ dbPath });
    let a = request.agent(oldApp.app);
    const reg = await a.post("/api/auth/register").send({
      name: "Returning learner",
      email: `upgrade-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    });
    assert.equal(reg.status, 201);
    const cookie = reg.headers["set-cookie"][0].split(";")[0];
    assert.equal(
      (await a.post("/api/courses/ielts-academic/select").send({})).status,
      200,
    );
    for (const l of oldA.lessons) await finish(a, await begin(a, l), l);
    assert.equal((await a.get("/api/dashboard")).body.totalLessons, 2);
    await a.post("/api/courses/ielts-general-training/select").send({});
    await finish(a, await begin(a, oldG.lessons[0]), oldG.lessons[0]);
    const suspended = await begin(a, oldG.lessons[1]);
    const r = await a.post(`/api/attempts/${suspended.id}/answer`).send({
      step: 0,
      answer: oldG.lessons[1].questions[0].accepted[0],
      requestId: randomUUID(),
    });
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, true);
    oldApp.close();
    oldApp = null;
    current = createApp({ dbPath });
    a = request.agent(current.app).set("Cookie", cookie);
    let d = (await a.get("/api/dashboard")).body;
    assert.equal(d.course.id, "ielts-general-training");
    assert.equal(d.totalLessons, 8);
    assert.equal(d.completedLessons, 1);
    assert.equal(d.user.xp, 60);
    assert.equal(d.units[1].lessons[0].status, "locked");
    const resumed = (await a.get(`/api/attempts/${suspended.id}`)).body;
    assert.equal(resumed.step, 1);
    assert.equal(resumed.question.source, oldG.lessons[1].questions[1].source);
    assert.equal(resumed.question.accepted, undefined);
    await finish(a, resumed, oldG.lessons[1]);
    d = (await a.get("/api/dashboard")).body;
    assert.equal(d.completedLessons, 2);
    assert.equal(d.units[1].lessons[0].status, "current");
    const g = examCourses.find((c) => c.id === "ielts-general-training"),
      academic = examCourses.find((c) => c.id === "ielts-academic");
    const pendingG = await begin(a, g.lessons[2]);
    await a.post("/api/courses/ielts-academic/select").send({});
    d = (await a.get("/api/dashboard")).body;
    assert.equal(d.totalLessons, 8);
    assert.equal(d.completedLessons, 2);
    assert.equal(d.units[1].lessons[0].status, "current");
    assert.equal(d.activeAttempts.length, 0);
    await finish(a, await begin(a, academic.lessons[2]), academic.lessons[2]);
    current.close();
    current = null;
    current = createApp({ dbPath });
    a = request.agent(current.app).set("Cookie", cookie);
    d = (await a.get("/api/dashboard")).body;
    assert.equal(d.course.id, "ielts-academic");
    assert.equal(d.completedLessons, 3);
    assert.equal(d.user.xp, 100);
    assert.equal(d.units[1].lessons[1].status, "current");
    await a.post("/api/courses/ielts-general-training/select").send({});
    d = (await a.get("/api/dashboard")).body;
    assert.equal(d.completedLessons, 2);
    assert.equal(d.units[1].lessons[1].status, "locked");
    assert.equal(d.activeAttempts[0].id, pendingG.id);
    assert.equal((await a.get(`/api/attempts/${pendingG.id}`)).body.step, 0);
  } finally {
    oldApp?.close();
    current?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
