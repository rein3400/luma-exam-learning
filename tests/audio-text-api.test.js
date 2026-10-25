import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";
import {
  readFileSync,
  mkdirSync,
  mkdtempSync,
  cpSync,
  rmSync,
  writeFileSync,
  unlinkSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { createApp } from "../server/app.js";
import { findCourse } from "../server/catalog.js";
import {
  defaultAudioStore,
  createAudioStore,
  AUDIO_DIRECTORY,
  resolveAudio,
} from "../server/audio.js";
import {
  learner,
  select,
  begin,
  finish,
  answer,
  dashboard,
} from "./helpers/review-fixtures.js";
const ac = findCourse("ielts-academic"),
  gt = findCourse("ielts-general-training"),
  first = (c) => c.lessons.find((l) => l.id === c.id + "-v1-u3-l1");
async function prepared(app, c) {
  const u = await learner(app);
  await select(u.agent, c.id);
  for (const l of c.lessons.slice(0, 6))
    await finish(u.agent, await begin(u.agent, l), l);
  return u;
}
const binary = (res, done) => {
  const chunks = [];
  res.on("data", (b) => chunks.push(b));
  res.on("end", () => done(null, Buffer.concat(chunks)));
};
const rows = (c) =>
  Object.fromEntries(
    c.db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      )
      .all()
      .map(({ name }) => [
        name,
        c.db.prepare("SELECT * FROM " + name + " ORDER BY rowid").all(),
      ]),
  );
test("typed audio applies word and punctuation rules through owned API with private replay-safe feedback", async () => {
  const c = createApp({ dbPath: ":memory:" });
  try {
    const { agent: a } = await prepared(c.app, ac),
      { agent: other } = await learner(c.app),
      l = first(ac),
      s = await begin(a, l),
      q = l.questions[0],
      url = `/api/attempts/${s.id}/audio/${q.id}`,
      bytes = readFileSync(defaultAudioStore.fileFor(q.audio));
    assert.equal(s.question.kind, "text");
    assert.deepEqual(s.question.answerPolicy, {
      normalization: "case-space",
      maxWords: 1,
    });
    assert.ok(!JSON.stringify(s).includes(q.audio.transcript[1].text));
    assert.ok(!JSON.stringify(s).includes('"accepted"'));
    assert.deepEqual((await a.get(url).buffer(true).parse(binary)).body, bytes);
    assert.equal((await a.head(url)).status, 200);
    const range = await a
      .get(url)
      .set("Range", "bytes=0-63")
      .buffer(true)
      .parse(binary);
    assert.equal(range.status, 206);
    assert.deepEqual(range.body, bytes.subarray(0, 64));
    assert.equal((await request(c.app).get(url)).status, 401);
    assert.equal((await other.get(url)).status, 404);
    assert.equal(
      (
        await a.get(
          `/api/attempts/${s.id}/audio/${ac.lessons[7].questions[0].id}`,
        )
      ).status,
      404,
    );
    const payload = {
        step: s.step,
        answer: "gallery.",
        requestId: randomUUID(),
      },
      r = await a.post(`/api/attempts/${s.id}/answer`).send(payload);
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, false);
    assert.equal(r.body.hearts, 4);
    assert.equal(r.body.correctAnswer, "gallery");
    assert.deepEqual(r.body.audioTranscript, q.audio.transcript);
    assert.ok(
      !JSON.stringify(r.body).includes(l.questions[1].audio.transcript[1].text),
    );
    const after = rows(c);
    assert.deepEqual(
      (await a.post(`/api/attempts/${s.id}/answer`).send(payload)).body,
      r.body,
    );
    assert.deepEqual(rows(c), after);
    assert.equal(
      (
        await a
          .post(`/api/attempts/${s.id}/answer`)
          .send({ ...payload, answer: "gallery" })
      ).status,
      409,
    );
    let state = (await a.get(`/api/attempts/${s.id}`)).body;
    const excessive = await a
      .post(`/api/attempts/${s.id}/answer`)
      .send({ step: state.step, answer: "an apron", requestId: randomUUID() });
    assert.equal(excessive.status, 200);
    assert.equal(excessive.body.correct, false);
    assert.equal(excessive.body.hearts, 3);
    state = (await a.get(`/api/attempts/${s.id}`)).body;
    await finish(a, state, l);
    const d = await dashboard(a);
    assert.equal(d.completedLessons, 7);
    assert.equal(d.user.xp, 140);
    assert.equal(d.review.recommendations[0].lessonId, l.id);
  } finally {
    c.close();
  }
});
test("typed audio freezes its key policy and bytes across registry mutation course switch and reopen", async () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const dir = mkdtempSync(resolve("tests/.tmp/audio-text-snapshot-")),
    dbPath = join(dir, "data.sqlite"),
    l = first(gt),
    q = l.questions[0],
    saved = {
      audio: q.audio,
      answerPolicy: q.answerPolicy,
      accepted: q.accepted,
    };
  let c = createApp({ dbPath });
  try {
    const { agent: a, cookie } = await prepared(c.app, gt),
      s = await begin(a, l),
      url = `/api/attempts/${s.id}/audio/${q.id}`,
      bytes = readFileSync(defaultAudioStore.fileFor(q.audio));
    q.audio = resolveAudio(l.questions[1].audio.assetId);
    q.answerPolicy = { normalization: "case-space", maxWords: 2 };
    q.accepted = ["the reception"];
    await select(a, ac.id);
    c.close();
    c = null;
    c = createApp({ dbPath });
    const other = request.agent(c.app).set("Cookie", cookie),
      resumed = await other.get(`/api/attempts/${s.id}`);
    assert.equal(resumed.status, 200);
    assert.deepEqual(
      resumed.body.question.answerPolicy,
      s.question.answerPolicy,
    );
    assert.deepEqual(resumed.body.question.audio, s.question.audio);
    const media = await other.get(url).buffer(true).parse(binary);
    assert.equal(media.status, 200);
    assert.deepEqual(media.body, bytes);
    const p = { step: 0, answer: " RECEPTION ", requestId: randomUUID() },
      r = await other.post(`/api/attempts/${s.id}/answer`).send(p);
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, true);
    assert.deepEqual(r.body.audioTranscript, saved.audio.transcript);
    assert.deepEqual(
      (await other.post(`/api/attempts/${s.id}/answer`).send(p)).body,
      r.body,
    );
    assert.equal((await dashboard(other)).course.id, ac.id);
    assert.equal((await dashboard(other)).completedLessons, 0);
    Object.assign(q, saved);
    await finish(other, (await other.get(`/api/attempts/${s.id}`)).body, l);
    await select(other, gt.id);
    assert.equal((await dashboard(other)).completedLessons, 7);
  } finally {
    Object.assign(q, saved);
    c?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
test("typed audio blocks first and final grading atomically on real media failures but replays committed receipts", async () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const dir = mkdtempSync(resolve("tests/.tmp/audio-text-failure-")),
    media = join(dir, "media");
  cpSync(AUDIO_DIRECTORY, media, { recursive: true });
  const store = createAudioStore({ directory: media }),
    c = createApp({ dbPath: ":memory:", audioStore: store });
  try {
    const { agent: a } = await prepared(c.app, ac),
      l = first(ac);
    let s = await begin(a, l);
    const q = l.questions[0],
      file = join(media, q.audio.sha256 + ".wav"),
      bytes = readFileSync(file),
      url = `/api/attempts/${s.id}/audio/${q.id}`,
      p = { step: 0, answer: "gallery.", requestId: randomUUID() };
    assert.equal((await a.get(url)).status, 200);
    const before = rows(c);
    unlinkSync(file);
    assert.equal((await a.get(url)).status, 503);
    let r = await a.post(`/api/attempts/${s.id}/answer`).send(p);
    assert.equal(r.status, 503, "Missing first typed-media guard");
    assert.deepEqual(r.body, { error: "Terjadi kesalahan server. Coba lagi." });
    assert.ok(!JSON.stringify(r.body).includes(media));
    assert.deepEqual(rows(c), before);
    writeFileSync(file, bytes);
    r = await a.post(`/api/attempts/${s.id}/answer`).send(p);
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, false);
    assert.equal(r.body.hearts, 4);
    const firstReceipt = r.body,
      after = rows(c);
    unlinkSync(file);
    assert.deepEqual(
      (await a.post(`/api/attempts/${s.id}/answer`).send(p)).body,
      firstReceipt,
    );
    assert.deepEqual(rows(c), after);
    writeFileSync(file, bytes);
    s = (await a.get(`/api/attempts/${s.id}`)).body;
    const q2 = l.questions[1],
      f2 = join(media, q2.audio.sha256 + ".wav"),
      b2 = readFileSync(f2),
      bad = Buffer.from(b2),
      p2 = { step: s.step, answer: q2.accepted[0], requestId: randomUUID() };
    assert.equal(
      (await a.get(`/api/attempts/${s.id}/audio/${q2.id}`)).status,
      200,
    );
    bad[bad.length - 2] ^= 1;
    const beforeCorrupt = rows(c);
    writeFileSync(f2, bad);
    assert.equal(
      (await a.post(`/api/attempts/${s.id}/answer`).send(p2)).status,
      503,
    );
    assert.deepEqual(rows(c), beforeCorrupt);
    writeFileSync(f2, b2);
    assert.equal(
      (await a.post(`/api/attempts/${s.id}/answer`).send(p2)).body.correct,
      true,
    );
    s = (await a.get(`/api/attempts/${s.id}`)).body;
    for (let n = 0; n < 8 && s.solved < 5; n++)
      s = (await answer(a, s, l)).state;
    assert.equal(s.solved, 5);
    assert.equal(s.question.id, q.id);
    assert.equal((await a.get(url)).status, 200);
    assert.doesNotThrow(() => store.fileFor(q.audio));
    const last = { step: s.step, answer: " GALLERY ", requestId: randomUUID() },
      beforeFinal = rows(c);
    unlinkSync(file);
    assert.equal(
      (await a.post(`/api/attempts/${s.id}/answer`).send(last)).status,
      503,
      "Missing final typed-media guard",
    );
    assert.deepEqual(rows(c), beforeFinal);
    writeFileSync(file, bytes);
    r = await a.post(`/api/attempts/${s.id}/answer`).send(last);
    assert.equal(r.status, 200);
    assert.equal(r.body.completed, true);
    assert.equal(r.body.result.xpAwarded, 20);
    const done = rows(c),
      receipt = r.body;
    unlinkSync(file);
    assert.deepEqual(
      (await a.post(`/api/attempts/${s.id}/answer`).send(last)).body,
      receipt,
    );
    assert.deepEqual(rows(c), done);
    writeFileSync(file, bytes);
    const d = await dashboard(a);
    assert.equal(d.completedLessons, 7);
    assert.equal(d.user.xp, 140);
    assert.equal(d.review.recommendations[0].lessonId, l.id);
  } finally {
    c.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
