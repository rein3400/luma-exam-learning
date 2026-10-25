import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { createApp } from "../server/app.js";
import { examCourses } from "../server/catalog.js";
async function account(c) {
  const a = request.agent(c.app);
  const r = await a.post("/api/auth/register").send({
    name: "Learner",
    email: `course-${randomUUID()}@example.test`,
    password: `Synthetic-${randomUUID()}!`,
  });
  assert.equal(r.status, 201);
  a.fixtureCookie = r.headers["set-cookie"][0].split(";")[0];
  return a;
}
async function start(a, id) {
  const r = await a.post(`/api/lessons/${id}/start`).send({ mode: "learn" });
  assert.equal(r.status, 201);
  return r.body;
}
async function finish(a, s) {
  const lesson = examCourses
    .flatMap((c) => c.lessons)
    .find((l) => l.id === s.lessonId);
  for (let i = 0; i < 20 && !s.completed; i++) {
    const q = lesson.questions.find((q) => q.id === s.question.id);
    const answer =
      q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0];
    const r = await a
      .post(`/api/attempts/${s.id}/answer`)
      .send({ step: s.step, answer, requestId: randomUUID() });
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, true);
    s = (await a.get(`/api/attempts/${s.id}`)).body;
  }
  assert.equal(s.completed, true);
  return s;
}
test("authenticated course selection persists privately and refuses unavailable profiles", async () => {
  const c = createApp({ dbPath: ":memory:" });
  try {
    const a = await account(c),
      b = await account(c);
    const r = await a.get("/api/courses");
    assert.equal(r.status, 200);
    assert.equal(r.body.courses.length, 9);
    assert.equal(r.body.selectedCourseId, null);
    assert.equal(r.body.legacy.id, "foundation-a1");
    assert.equal((await request(c.app).get("/api/courses")).status, 401);
    assert.ok(!JSON.stringify(r.body).includes('"accepted"'));
    assert.equal(
      (await a.post("/api/courses/itp-speaking-digital/select").send({}))
        .status,
      409,
    );
    assert.equal((await a.get("/api/me")).body.user.activeCourseId, null);
    assert.equal(
      (await a.post("/api/courses/not-a-course/select").send({})).status,
      404,
    );
    assert.equal(
      (
        await a
          .post("/api/courses/itp-level-1/select")
          .send({ userId: "other" })
      ).status,
      400,
    );
    const selected = await a.post("/api/courses/itp-level-1/select").send({});
    assert.equal(selected.status, 200);
    assert.equal(selected.body.user.activeCourseId, "itp-level-1");
    assert.equal(
      (await a.get("/api/me")).body.user.activeCourseId,
      "itp-level-1",
    );
    assert.equal((await b.get("/api/me")).body.user.activeCourseId, null);
    const dash = await a.get("/api/dashboard");
    assert.equal(dash.status, 200);
    assert.equal(dash.body.course.id, "itp-level-1");
    assert.equal(dash.body.totalLessons, 8);
    assert.equal(dash.body.units.length, 3);
    assert.equal(dash.body.units[0].lessons[1].status, "locked");
  } finally {
    c.close();
  }
});

test("course switching preserves attempts and only unlocks the owning course", async () => {
  const c = createApp({ dbPath: ":memory:" });
  try {
    const a = await account(c);
    const left = examCourses.find((c) => c.id === "itp-level-1"),
      right = examCourses.find((c) => c.id === "ielts-general-training");
    await a.post(`/api/courses/${left.id}/select`).send({});
    await finish(a, await start(a, left.lessons[0].id));
    const suspended = await start(a, left.lessons[1].id);
    await a.post(`/api/courses/${right.id}/select`).send({});
    let d = (await a.get("/api/dashboard")).body;
    assert.equal(d.completedLessons, 0);
    assert.equal(d.allCompletedLessons, 1);
    assert.equal(d.user.xp, 20);
    assert.equal(d.units[0].lessons[1].status, "locked");
    assert.equal(d.activeAttempts.length, 0);
    assert.equal(
      (
        await a
          .post(`/api/lessons/${right.lessons[1].id}/start`)
          .send({ mode: "learn" })
      ).status,
      403,
    );
    const resumed = (await a.get(`/api/attempts/${suspended.id}`)).body;
    assert.equal(resumed.courseId, left.id);
    assert.equal(resumed.step, 0);
    await a.post(`/api/courses/${left.id}/select`).send({});
    d = (await a.get("/api/dashboard")).body;
    assert.equal(d.completedLessons, 1);
    assert.equal(d.activeAttempts[0].id, suspended.id);
  } finally {
    c.close();
  }
});
test("new attempts retain their original private lesson snapshot after a catalog edit", async () => {
  const c = createApp({ dbPath: ":memory:" }),
    course = examCourses.find((c) => c.id === "itp-level-1"),
    q = course.lessons[0].questions[0],
    original = structuredClone(q);
  try {
    const a = await account(c),
      s = await start(a, course.lessons[0].id);
    q.source = "Catalog text changed";
    q.accepted = ["is"];
    q.explanation = "Changed explanation";
    const read = await a.get(`/api/attempts/${s.id}`);
    assert.equal(read.status, 200);
    assert.equal(
      read.body.question.source,
      "The keys to the cabinet ___ on the desk.",
    );
    assert.ok(!JSON.stringify(read.body).includes("lessonSnapshot"));
    assert.equal(read.body.question.accepted, undefined);
    const r = await a
      .post(`/api/attempts/${s.id}/answer`)
      .send({ step: 0, answer: "are", requestId: randomUUID() });
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, true);
    assert.equal(r.body.explanation, original.explanation);
  } finally {
    Object.assign(q, original);
    c.close();
  }
});
for (const course of examCourses.filter((c) => c.availability === "preview"))
  test(`all authored starter lessons complete through API: ${course.id}`, async () => {
    const c = createApp({ dbPath: ":memory:" });
    try {
      const a = await account(c);
      await a.post(`/api/courses/${course.id}/select`).send({});
      for (const l of course.lessons) await finish(a, await start(a, l.id));
      const d = (await a.get("/api/dashboard")).body;
      assert.equal(d.completedLessons, 8);
      assert.equal(d.user.xp, 160);
      assert.equal(d.user.hearts, 5);
    } finally {
      c.close();
    }
  });
