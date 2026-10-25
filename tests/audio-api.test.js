import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import {
  readFileSync,
  mkdirSync,
  mkdtempSync,
  cpSync,
  rmSync,
  writeFileSync,
  unlinkSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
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
  answer,
  finish,
  dashboard,
} from "./helpers/review-fixtures.js";
const course = findCourse("ibt-current-2026"),
  lessons = course.lessons.filter((l) => l.unitId === "ibt-current-2026-v1-u3");
export async function prepared(app) {
  const u = await learner(app);
  await select(u.agent, course.id);
  for (const l of course.lessons.slice(0, 6))
    await finish(u.agent, await begin(u.agent, l), l);
  return u;
}
test("captured audio bytes and transcript survive catalog edits course switching and reopen", async () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const dir = mkdtempSync(resolve("tests/.tmp/audio-snapshot-")),
    dbPath = join(dir, "data.sqlite"),
    q = lessons[0].questions[0],
    saved = q.audio;
  let c = createApp({ dbPath });
  try {
    const { agent: a, cookie } = await prepared(c.app),
      s = await begin(a, lessons[0]),
      url = `/api/attempts/${s.id}/audio/${q.id}`,
      bytes = readFileSync(defaultAudioStore.fileFor(saved));
    q.audio = resolveAudio(lessons[0].questions[1].audio.assetId);
    await select(a, "ielts-academic");
    assert.deepEqual((await a.get(url).buffer(true).parse(binary)).body, bytes);
    c.close();
    c = null;
    c = createApp({ dbPath });
    const b = request.agent(c.app).set("Cookie", cookie);
    assert.deepEqual((await b.get(url).buffer(true).parse(binary)).body, bytes);
    const r = await answer(
      b,
      (await b.get(`/api/attempts/${s.id}`)).body,
      lessons[0],
    );
    assert.deepEqual(r.receipt.audioTranscript, saved.transcript);
    assert.equal((await dashboard(b)).course.id, "ielts-academic");
    assert.equal((await dashboard(b)).completedLessons, 0);
  } finally {
    q.audio = saved;
    c?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
const binary = (res, done) => {
  const chunks = [];
  res.on("data", (b) => chunks.push(b));
  res.on("end", () => done(null, Buffer.concat(chunks)));
};
test("owned attempt plays exact original audio with HTTP ranges and returns only answered transcript", async () => {
  const c = createApp({ dbPath: ":memory:" });
  try {
    const { agent: a } = await prepared(c.app),
      { agent: b } = await learner(c.app),
      s = await begin(a, lessons[0]),
      q = lessons[0].questions[0],
      url = `/api/attempts/${s.id}/audio/${q.id}`,
      bytes = readFileSync(defaultAudioStore.fileFor(q.audio));
    assert.ok(s.question.audio);
    assert.ok(!JSON.stringify(s).includes(q.audio.transcript[0].text));
    let r = await a.get(url).buffer(true).parse(binary);
    assert.equal(r.status, 200, "Missing owner-scoped audio route");
    assert.match(r.headers["content-type"], /^audio\/wav/);
    assert.match(r.headers["cache-control"], /no-store/);
    assert.deepEqual(r.body, bytes);
    r = await a.head(url);
    assert.equal(r.status, 200);
    assert.equal(Number(r.headers["content-length"]), bytes.length);
    for (const [range, part, start, end] of [
      ["bytes=0-63", bytes.subarray(0, 64), 0, 63],
      ["bytes=-16", bytes.subarray(-16), bytes.length - 16, bytes.length - 1],
    ]) {
      r = await a.get(url).set("Range", range).buffer(true).parse(binary);
      assert.equal(r.status, 206);
      assert.deepEqual(r.body, part);
      assert.equal(
        r.headers["content-range"],
        `bytes ${start}-${end}/${bytes.length}`,
      );
    }
    assert.equal(
      (await a.get(url).set("Range", "bytes=999999999-")).status,
      416,
    );
    assert.equal((await request(c.app).get(url)).status, 401);
    assert.equal((await b.get(url)).status, 404);
    assert.equal(
      (await a.get(`/api/attempts/${s.id}/audio/unknown`)).status,
      404,
    );
    assert.equal(
      (
        await a.get(
          `/api/attempts/${s.id}/audio/${encodeURIComponent("../manifest.json")}`,
        )
      ).status,
      404,
    );
    const result = await answer(a, s, lessons[0], true);
    assert.deepEqual(result.receipt.audioTranscript, q.audio.transcript);
    assert.ok(
      !JSON.stringify(result.receipt).includes(
        lessons[0].questions[1].audio.transcript[0].text,
      ),
    );
    assert.equal(result.receipt.hearts, 4);
    assert.deepEqual(
      (await a.post(`/api/attempts/${s.id}/answer`).send(result.payload)).body,
      result.receipt,
    );
    await finish(a, result.state, lessons[0]);
    const d = await dashboard(a);
    assert.equal(d.completedLessons, 7);
    assert.equal(d.user.xp, 140);
    assert.equal(d.review.recommendations[0].lessonId, lessons[0].id);
    assert.equal((await a.get(url)).status, 200);
  } finally {
    c.close();
  }
});
test("new grades fail atomically on missing or corrupt media while exact old receipts replay", async () => {
  mkdirSync("tests/.tmp", { recursive: true });
  const dir = mkdtempSync(resolve("tests/.tmp/audio-failure-")),
    media = join(dir, "media");
  cpSync(AUDIO_DIRECTORY, media, { recursive: true });
  const c = createApp({
    dbPath: ":memory:",
    audioStore: createAudioStore({ directory: media }),
  });
  const rows = () =>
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
  try {
    const { agent: a } = await prepared(c.app);
    let s = await begin(a, lessons[0]);
    const q = lessons[0].questions[0],
      file = join(media, q.audio.sha256 + ".wav"),
      bytes = readFileSync(file),
      payload = {
        step: s.step,
        answer: q.options.find((o) => !q.accepted.includes(o)),
        requestId: randomUUID(),
      },
      before = rows();
    unlinkSync(file);
    assert.equal(
      (await a.get(`/api/attempts/${s.id}/audio/${q.id}`)).status,
      503,
    );
    let r = await a.post(`/api/attempts/${s.id}/answer`).send(payload);
    assert.equal(r.status, 503, "Unavailable media must block new grade");
    assert.deepEqual(rows(), before);
    assert.ok(!JSON.stringify(r.body).includes(media));
    writeFileSync(file, bytes);
    r = await a.post(`/api/attempts/${s.id}/answer`).send(payload);
    assert.equal(r.status, 200);
    assert.equal(r.body.correct, false);
    assert.equal(r.body.hearts, 4);
    const receipt = r.body;
    unlinkSync(file);
    const after = rows();
    assert.deepEqual(
      (await a.post(`/api/attempts/${s.id}/answer`).send(payload)).body,
      receipt,
    );
    assert.deepEqual(rows(), after);
    writeFileSync(file, bytes);
    s = (await a.get(`/api/attempts/${s.id}`)).body;
    const q2 = lessons[0].questions[1],
      f2 = join(media, q2.audio.sha256 + ".wav"),
      b2 = readFileSync(f2),
      bad = Buffer.from(b2);
    bad[bad.length - 2] ^= 1;
    writeFileSync(f2, bad);
    const next = {
        step: s.step,
        answer: q2.accepted[0],
        requestId: randomUUID(),
      },
      before2 = rows();
    assert.equal(
      (await a.post(`/api/attempts/${s.id}/answer`).send(next)).status,
      503,
    );
    assert.deepEqual(rows(), before2);
    writeFileSync(f2, b2);
    assert.equal(
      (await a.post(`/api/attempts/${s.id}/answer`).send(next)).body.correct,
      true,
    );
    s = (await a.get(`/api/attempts/${s.id}`)).body;
    for (let i = 0; i < 8 && s.solved < 5; i++)
      s = (await answer(a, s, lessons[0])).state;
    assert.equal(s.solved, 5);
    assert.equal(s.question.id, q.id);
    assert.doesNotThrow(
      () => createAudioStore({ directory: media }).fileFor(q.audio),
      "Restored audio bytes must be healthy",
    );
    assert.deepEqual(
      JSON.parse(
        c.db.prepare("SELECT state FROM attempts WHERE id=?").get(s.id).state,
      ).lessonSnapshot.questions[0].audio,
      q.audio,
    );
    assert.equal(
      (await a.get(`/api/attempts/${s.id}/audio/${q.id}`)).status,
      200,
    );
    const final = {
        step: s.step,
        answer: q.accepted[0],
        requestId: randomUUID(),
      },
      beforeFinal = rows();
    unlinkSync(file);
    assert.equal(
      (await a.post(`/api/attempts/${s.id}/answer`).send(final)).status,
      503,
      "Unavailable final media must not award completion",
    );
    assert.deepEqual(rows(), beforeFinal);
    writeFileSync(file, bytes);
    const finished = await a.post(`/api/attempts/${s.id}/answer`).send(final);
    assert.equal(finished.status, 200);
    assert.equal(finished.body.completed, true);
    assert.equal(finished.body.result.xpAwarded, 20);
    const d = await dashboard(a);
    assert.equal(d.completedLessons, 7);
    assert.equal(d.user.xp, 140);
    assert.equal(d.review.recommendations[0].lessonId, lessons[0].id);
  } finally {
    c.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
