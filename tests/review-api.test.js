import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID, createHash } from "node:crypto";
import { createApp } from "../server/app.js";
import { examCourses } from "../server/catalog.js";
import {
  learner,
  select,
  begin,
  answer,
  finish,
  dashboard,
} from "./helpers/review-fixtures.js";
const course = examCourses.find((c) => c.id === "toeic-lr");

test("schedule write failure rolls back final answer progress reward and receipt atomically", async () => {
  const c = createApp({
    dbPath: ":memory:",
    now: () => Date.parse("2026-10-25T03:00:00Z"),
  });
  try {
    const { agent: a, user } = await learner(c.app),
      l = course.lessons[0];
    await select(a, course.id);
    let s = await begin(a, l);
    for (let i = 0; i < 5; i++) s = (await answer(a, s, l)).state;
    const tables = [
      "users",
      "attempts",
      "lesson_progress",
      "reward_days",
      "daily_activity",
      "answer_receipts",
      "lesson_reviews",
    ];
    const snapshot = () =>
      Object.fromEntries(
        tables.map((t) => [
          t,
          createHash("sha256")
            .update(
              JSON.stringify(
                c.db.prepare("SELECT * FROM " + t + " ORDER BY rowid").all(),
              ),
            )
            .digest("hex"),
        ]),
      );
    const before = snapshot(),
      q = l.questions.find((q) => q.id === s.question.id),
      payload = {
        step: s.step,
        answer:
          q.kind === "arrange" ? q.accepted[0].split(/\s+/) : q.accepted[0],
        requestId: randomUUID(),
      };
    c.db.exec(
      "CREATE TRIGGER reject_review BEFORE INSERT ON lesson_reviews BEGIN SELECT RAISE(ABORT,'review-test-failure'); END",
    );
    const failed = await a.post(`/api/attempts/${s.id}/answer`).send(payload);
    assert.equal(failed.status, 500);
    assert.deepEqual(snapshot(), before);
    assert.equal((await a.get(`/api/attempts/${s.id}`)).body.step, 5);
    c.db.exec("DROP TRIGGER reject_review");
    const good = await a.post(`/api/attempts/${s.id}/answer`).send(payload);
    assert.equal(good.status, 200);
    assert.equal(good.body.completed, true);
    assert.equal(good.body.result.xpAwarded, 20);
    assert.equal(
      c.db
        .prepare("SELECT count(*) n FROM lesson_reviews WHERE user_id=?")
        .get(user.id).n,
      1,
    );
    assert.deepEqual(
      (await a.post(`/api/attempts/${s.id}/answer`).send(payload)).body,
      good.body,
    );
    assert.equal((await dashboard(a)).user.xp, 20);
    let other = await begin(a, l);
    await answer(a, other, l, true);
    let practiceState = await begin(a, l, "practice");
    for (let i = 0; i < 5; i++)
      practiceState = (await answer(a, practiceState, l)).state;
    assert.equal((await dashboard(a)).user.hearts, 4);
    const beforeUpdate = snapshot(),
      last = l.questions.find((q) => q.id === practiceState.question.id),
      retryPayload = {
        step: practiceState.step,
        answer:
          last.kind === "arrange"
            ? last.accepted[0].split(/\s+/)
            : last.accepted[0],
        requestId: randomUUID(),
      };
    c.db.exec(
      "CREATE TRIGGER reject_review_update BEFORE UPDATE ON lesson_reviews BEGIN SELECT RAISE(ABORT,'review-update-test-failure'); END",
    );
    assert.equal(
      (
        await a
          .post(`/api/attempts/${practiceState.id}/answer`)
          .send(retryPayload)
      ).status,
      500,
    );
    assert.deepEqual(snapshot(), beforeUpdate);
    assert.equal((await dashboard(a)).user.hearts, 4);
    c.db.exec("DROP TRIGGER reject_review_update");
    const recovery = await a
      .post(`/api/attempts/${practiceState.id}/answer`)
      .send(retryPayload);
    assert.equal(recovery.status, 200);
    assert.equal(recovery.body.result.hearts, 5);
    assert.equal(recovery.body.result.xpAwarded, 0);
  } finally {
    c.close();
  }
});
test("reinforcement is recommended before already due lessons with deterministic source order", async () => {
  let clock = Date.parse("2026-10-25T03:00:00Z");
  const c = createApp({ dbPath: ":memory:", now: () => clock });
  try {
    const { agent: a } = await learner(c.app);
    await select(a, course.id);
    await finish(a, await begin(a, course.lessons[0]), course.lessons[0]);
    clock = Date.parse("2026-10-26T03:00:00Z");
    let s = await begin(a, course.lessons[1]);
    s = (await answer(a, s, course.lessons[1], true)).state;
    await finish(a, s, course.lessons[1]);
    let d = await dashboard(a);
    assert.equal(d.review.dueCount, 2);
    assert.deepEqual(
      d.review.recommendations.map((r) => [r.lessonId, r.status]),
      [
        [course.lessons[1].id, "reinforce"],
        [course.lessons[0].id, "due"],
      ],
    );
    await finish(
      a,
      await begin(a, course.lessons[1], "practice"),
      course.lessons[1],
    );
    d = await dashboard(a);
    assert.deepEqual(
      d.review.recommendations.map((r) => r.lessonId),
      [course.lessons[0].id],
    );
    assert.equal(d.review.upcoming[0].lessonId, course.lessons[1].id);
  } finally {
    c.close();
  }
});

test("review tracking excludes unlearned practice and stays private to the captured course", async () => {
  let clock = Date.parse("2026-10-25T03:00:00Z");
  const c = createApp({ dbPath: ":memory:", now: () => clock });
  try {
    const { agent: a, user } = await learner(c.app),
      { agent: b } = await learner(c.app),
      l = course.lessons[0];
    await select(a, course.id);
    await finish(a, await begin(a, l, "practice"), l);
    assert.equal(
      c.db.prepare("SELECT count(*) n FROM lesson_reviews").get().n,
      0,
      "Unlearned practice must not create a schedule",
    );
    assert.equal((await dashboard(a)).completedLessons, 0);
    let s = await begin(a, l);
    s = (await answer(a, s, l, true)).state;
    await select(a, "ielts-academic");
    await finish(a, s, l);
    let d = await dashboard(a);
    assert.equal(d.course.id, "ielts-academic");
    assert.equal(d.review.dueCount, 0);
    await select(b, course.id);
    assert.equal((await dashboard(b)).review.dueCount, 0);
    assert.equal((await b.get(`/api/attempts/${s.id}`)).status, 404);
    await select(a, course.id);
    d = await dashboard(a);
    assert.equal(d.review.dueCount, 1);
    assert.equal(d.review.recommendations[0].status, "reinforce");
    assert.equal(d.review.recommendations[0].lastMistakes, 1);
    assert.equal(d.user.hearts, 4);
    await finish(a, await begin(a, l, "practice"), l);
    d = await dashboard(a);
    assert.equal(d.user.xp, 20);
    assert.equal(d.user.hearts, 5);
    assert.equal(d.completedLessons, 1);
    assert.equal(d.review.upcoming[0].dueDay, "2026-10-26");
    assert.equal(d.review.dueCount, 0);
    assert.equal(d.units[1].lessons[0].status, "locked");
    clock += 1000;
    await finish(a, await begin(a, l, "practice"), l);
    assert.equal(
      c.db
        .prepare("SELECT stage FROM lesson_reviews WHERE user_id=?")
        .get(user.id).stage,
      1,
    );
    assert.equal((await dashboard(a)).review.upcoming[0].dueDay, "2026-10-26");
    clock = Date.parse("2026-10-26T03:00:00Z");
    await finish(a, await begin(a, l, "practice"), l);
    assert.equal(
      c.db
        .prepare("SELECT stage FROM lesson_reviews WHERE user_id=?")
        .get(user.id).stage,
      2,
    );
    assert.equal((await dashboard(a)).review.upcoming[0].dueDay, "2026-10-29");
    assert.equal((await dashboard(a)).user.xp, 20);
  } finally {
    c.close();
  }
});

test("real completion schedules once and due status changes exactly at the WIB boundary", async () => {
  let clock = Date.parse("2026-10-24T16:00:00.000Z");
  const c = createApp({ dbPath: ":memory:", now: () => clock });
  try {
    const { agent: a, user } = await learner(c.app);
    await select(a, course.id);
    let d = await dashboard(a);
    assert.ok(d.review, "Missing owned review summary");
    assert.equal(d.review.policy, "lesson-spaced-v1");
    assert.deepEqual(d.review.recommendations, []);
    assert.deepEqual(d.review.upcoming, []);
    assert.equal(d.review.today, "2026-10-24");
    const lesson = course.lessons[0];
    let state = await begin(a, lesson);
    state = (await answer(a, state, lesson)).state;
    assert.equal((await dashboard(a)).review.upcomingCount, 0);
    const done = await finish(a, state, lesson);
    d = await dashboard(a);
    assert.equal(d.user.xp, 20);
    assert.equal(d.review.upcomingCount, 1);
    assert.equal(d.review.dueCount, 0);
    const item = d.review.upcoming[0];
    assert.equal(item.lessonId, lesson.id);
    assert.equal(item.dueDay, "2026-10-25");
    assert.equal(item.status, "upcoming");
    assert.equal(item.lastMistakes, 0);
    assert.deepEqual(
      Object.keys(item).sort(),
      [
        "lessonId",
        "title",
        "status",
        "dueDay",
        "lastCompletedDay",
        "lastMistakes",
      ].sort(),
    );
    const row = c.db
      .prepare("SELECT * FROM lesson_reviews WHERE user_id=? AND lesson_id=?")
      .get(user.id, lesson.id);
    assert.equal(row.stage, 1);
    assert.equal(row.course_id, course.id);
    assert.equal(row.last_completed_at, clock);
    clock = Date.parse("2026-10-24T16:59:59.999Z");
    assert.equal((await dashboard(a)).review.dueCount, 0);
    clock = Date.parse("2026-10-24T17:00:00.000Z");
    d = await dashboard(a);
    assert.equal(d.review.today, "2026-10-25");
    assert.equal(d.review.dueCount, 1);
    assert.equal(d.review.recommendations[0].status, "due");
    assert.equal(d.review.upcomingCount, 0);
    const replay = await a
      .post(`/api/attempts/${done.attemptId}/answer`)
      .send(done.payload);
    assert.equal(replay.status, 200);
    assert.deepEqual(replay.body, done.receipt);
    assert.equal(
      (
        await a
          .post(`/api/attempts/${done.attemptId}/answer`)
          .send({ ...done.payload, answer: "changed" })
      ).status,
      409,
    );
    assert.deepEqual(
      c.db
        .prepare("SELECT * FROM lesson_reviews WHERE user_id=? AND lesson_id=?")
        .get(user.id, lesson.id),
      row,
    );
    assert.equal((await request(c.app).get("/api/dashboard")).status, 401);
  } finally {
    c.close();
  }
});
