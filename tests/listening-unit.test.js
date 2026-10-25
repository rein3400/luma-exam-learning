import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findCourse } from "../server/catalog.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
import { defaultAudioStore } from "../server/audio.js";
const cid = "ibt-current-2026",
  uid = cid + "-v1-u3";
test("first Listening unit publishes two complete original audio lessons while preserving v1.6 objects", () => {
  const course = findCourse(cid),
    unit = course.units.find((u) => u.id === uid);
  assert.ok(unit, "Missing playable Listening unit");
  const lessons = course.lessons.filter((l) => l.unitId === uid);
  assert.equal(lessons.length, 2);
  const refs = new Set();
  for (const l of lessons) {
    assert.equal(l.questions.length, 6);
    for (const q of l.questions) {
      assert.equal(q.kind, "choice");
      assert.ok(q.audio.transcript.length);
      assert.ok(defaultAudioStore.fileFor(q.audio));
      refs.add(q.audio.sha256);
      assert.ok(!q.stimuli);
      for (const t of q.audio.transcript)
        assert.ok(!JSON.stringify(publicQuestion(q)).includes(t.text));
      for (const o of q.options)
        assert.equal(gradeAnswer(q, o), q.accepted.includes(o));
    }
  }
  assert.equal(refs.size, 12);
  const old = JSON.parse(
      readFileSync(
        new URL(
          "./fixtures/runtime-v1.6/content/exams/packs/ibt-current-2026.json",
          import.meta.url,
        ),
      ),
    ),
    now = JSON.parse(
      readFileSync(
        new URL(
          "../content/exams/packs/ibt-current-2026.json",
          import.meta.url,
        ),
      ),
    );
  assert.deepEqual(now.units.slice(0, old.units.length), old.units);
  assert.deepEqual(now.lessons.slice(0, old.lessons.length), old.lessons);
  assert.deepEqual(now.stimuli, old.stimuli);
});
