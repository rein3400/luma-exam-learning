import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, rmSync } from "node:fs";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { createApp } from "../server/app.js";
import { lessons } from "../server/content.js";

test("additive legacy migration preserves cookie, rewards, progress and v1 attempts across reopen", async () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const file = `tests/.tmp/legacy-${randomUUID()}.sqlite`;
  let ctx = createApp({ dbPath: file });
  try {
    const a = request.agent(ctx.app);
    const registration = await a.post("/api/auth/register").send({
      name: "Legacy Learner",
      email: `legacy-${randomUUID()}@example.test`,
      password: `Synthetic-${randomUUID()}!`,
    });
    assert.equal(registration.status, 201);
    const cookie = registration.headers["set-cookie"][0].split(";")[0],
      uid = registration.body.user.id;
    let s = (await a.post("/api/lessons/u1-l1/start").send({ mode: "learn" }))
      .body;
    for (const q of lessons[0].questions) {
      const r = await a.post(`/api/attempts/${s.id}/answer`).send({
        step: s.step,
        answer: q.kind === "arrange" ? q.accepted[0].split(" ") : q.accepted[0],
        requestId: randomUUID(),
      });
      assert.equal(r.status, 200);
      s = (await a.get(`/api/attempts/${s.id}`)).body;
    }
    assert.equal(s.completed, true);
    const active = (
      await a.post("/api/lessons/u1-l2/start").send({ mode: "learn" })
    ).body;
    ctx.close();
    ctx = null;
    const legacy = new DatabaseSync(file);
    try {
      legacy.exec("ALTER TABLE users DROP COLUMN active_course_id");
      assert.ok(
        !legacy
          .prepare("PRAGMA table_info(users)")
          .all()
          .some((c) => c.name === "active_course_id"),
      );
      for (const row of legacy.prepare("SELECT id,state FROM attempts").all()) {
        const state = JSON.parse(row.state);
        delete state.lessonSnapshot;
        legacy
          .prepare("UPDATE attempts SET state=? WHERE id=?")
          .run(JSON.stringify(state), row.id);
      }
    } finally {
      legacy.close();
    }
    ctx = createApp({ dbPath: file });
    let me = await request(ctx.app).get("/api/me").set("Cookie", cookie);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.id, uid);
    assert.equal(me.body.user.activeCourseId, "foundation-a1");
    assert.equal(me.body.user.xp, 20);
    assert.equal(me.body.user.hearts, 5);
    let dashboard = await request(ctx.app)
      .get("/api/dashboard")
      .set("Cookie", cookie);
    assert.equal(dashboard.body.completedLessons, 1);
    assert.equal(dashboard.body.activeAttempts[0].id, active.id);
    assert.equal(
      ctx.db.prepare("SELECT count(*) AS n FROM answer_receipts").get().n,
      6,
    );
    const resumed = await request(ctx.app)
      .get(`/api/attempts/${active.id}`)
      .set("Cookie", cookie);
    assert.equal(resumed.status, 200);
    assert.equal(resumed.body.question.id, lessons[1].questions[0].id);
    assert.equal(
      (
        await request(ctx.app)
          .post("/api/courses/itp-level-2/select")
          .set("Cookie", cookie)
          .send({})
      ).status,
      200,
    );
    ctx.close();
    ctx = null;
    ctx = createApp({ dbPath: file });
    me = await request(ctx.app).get("/api/me").set("Cookie", cookie);
    assert.equal(me.body.user.activeCourseId, "itp-level-2");
    assert.equal(me.body.user.xp, 20);
    const final = await request(ctx.app)
      .get(`/api/attempts/${active.id}`)
      .set("Cookie", cookie);
    assert.equal(final.status, 200);
    assert.equal(final.body.courseId, "foundation-a1");
    assert.equal(final.body.step, 0);
  } finally {
    ctx?.close();
    for (const suffix of ["", "-wal", "-shm"])
      rmSync(file + suffix, { force: true });
  }
});
