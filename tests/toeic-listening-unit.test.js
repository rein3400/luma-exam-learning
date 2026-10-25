import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { findCourse } from "../server/catalog.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
import { defaultAudioStore } from "../server/audio.js";
const cid = "toeic-lr",
  uid = cid + "-v1-u3",
  json = (url) => JSON.parse(readFileSync(new URL(url, import.meta.url)));
test("TOEIC workplace Listening adds two original playable lessons and preserves all v1.7 content", () => {
  const c = findCourse(cid),
    unit = c.units.find((u) => u.id === uid);
  assert.ok(unit, "Missing TOEIC Listening unit");
  const lessons = c.lessons.filter((l) => l.unitId === uid);
  assert.equal(lessons.length, 2);
  assert.deepEqual(
    lessons.map((l) => l.title),
    ["Respons kerja, bukan sekadar kata", "Pesan singkat, langkah berikutnya"],
  );
  const digests = new Set(),
    scripts = new Set();
  for (const l of lessons) {
    assert.equal(l.questions.length, 6);
    for (const q of l.questions) {
      assert.equal(q.kind, "choice");
      assert.match(q.audio.assetId, /^toeic-lr-v1-u3-/);
      const bytes = readFileSync(defaultAudioStore.fileFor(q.audio));
      assert.equal(
        createHash("sha256").update(bytes).digest("hex"),
        q.audio.sha256,
      );
      assert.equal(q.audio.transcript.length, 1);
      digests.add(q.audio.sha256);
      scripts.add(q.audio.transcript[0].text);
      assert.ok(!q.stimuli);
      for (const o of q.options)
        assert.equal(gradeAnswer(q, o), q.accepted.includes(o));
      const projected = JSON.stringify(publicQuestion(q));
      assert.ok(!projected.includes(q.audio.transcript[0].text));
      assert.ok(!projected.includes(q.audio.sha256));
    }
  }
  assert.equal(digests.size, 12);
  assert.equal(scripts.size, 12);
  assert.ok(
    Math.min(...lessons[1].questions.map((q) => q.audio.durationMs)) >
      Math.max(...lessons[0].questions.map((q) => q.audio.durationMs)),
  );
  for (const id of [
    "toeic-lr",
    "ibt-current-2026",
    "itp-level-1",
    "itp-level-2",
    "ielts-academic",
    "ielts-general-training",
  ]) {
    const old = json(
        "./fixtures/runtime-v1.7/content/exams/packs/" + id + ".json",
      ),
      now = json("../content/exams/packs/" + id + ".json");
    assert.equal(now.courseId, old.courseId);
    assert.equal(now.revision, old.revision);
    for (const key of ["units", "lessons", "stimuli"])
      assert.deepEqual(now[key].slice(0, old[key].length), old[key]);
  }
  const old = json("./fixtures/runtime-v1.7/content/audio/manifest.json"),
    now = json("../content/audio/manifest.json");
  assert.deepEqual(now.assets.slice(0, old.assets.length), old.assets);
  for (const a of old.assets) {
    const bytes = readFileSync(
      new URL("../content/audio/" + a.sha256 + ".wav", import.meta.url),
    );
    assert.equal(createHash("sha256").update(bytes).digest("hex"), a.sha256);
  }
});
test("workplace scripts preserve indirect replies sequence and provisional-state meaning", () => {
  const c = findCourse(cid),
    response = c.lessons.find((l) => l.id === uid + "-l1").questions,
    talk = c.lessons.find((l) => l.id === uid + "-l2").questions,
    speech = (q) => q.audio.transcript.map((t) => t.text).join(" ");
  assert.match(speech(response[0]), /^Who will show the new staff/);
  assert.deepEqual(response[0].accepted, [
    "The training coordinator has offered to do it.",
  ]);
  assert.match(
    response[0].explanation,
    /menawarkan bantuan/,
    "An offer is relevant, not proof of a confirmed assignment",
  );
  assert.match(speech(response[1]), /^Where should I leave/);
  assert.deepEqual(response[1].accepted, [
    "Put them in the tray beside reception.",
  ]);
  assert.match(speech(response[2]), /^Why hasn.t/);
  assert.deepEqual(response[2].accepted, [
    "We're still waiting for the manager's approval.",
  ]);
  assert.deepEqual(response[3].accepted, [
    "I'm on a delivery then, but I can ask someone else.",
  ]);
  assert.deepEqual(response[4].accepted, [
    "The supplier hasn't confirmed a date yet.",
  ]);
  assert.deepEqual(response[5].accepted, [
    "Let's check the number of guests first.",
  ]);
  assert.match(speech(talk[0]), /by video, not at our downtown office/);
  assert.match(speech(talk[0]), /start time is still ten/);
  assert.deepEqual(talk[0].accepted, ["Reply to the invitation email."]);
  assert.match(speech(talk[1]), /leave from platform four/);
  assert.match(speech(talk[1]), /departure time is unchanged/);
  assert.deepEqual(talk[1].accepted, ["Platform four"]);
  assert.match(speech(talk[2]), /Paper handouts will be supplied/);
  assert.match(speech(talk[2]), /not be enough wall sockets/);
  assert.deepEqual(talk[2].accepted, ["Power sockets will be limited."]);
  assert.match(speech(talk[3]), /repair is not finished/);
  assert.match(speech(talk[3]), /expect the part tomorrow/);
  assert.match(speech(talk[3]), /wait for that call before visiting/);
  assert.deepEqual(talk[3].accepted, [
    "It has been inspected but is not ready to collect.",
  ]);
  assert.match(speech(talk[4]), /after the introductory presentation/);
  assert.deepEqual(talk[4].accepted, ["An introductory presentation."]);
  assert.match(speech(talk[5]), /reservation is not final yet/);
  assert.match(
    speech(talk[5]),
    /Once we receive them, we will email the final booking details/,
  );
  assert.deepEqual(talk[5].accepted, [
    "To explain how to confirm a provisional booking.",
  ]);
});
