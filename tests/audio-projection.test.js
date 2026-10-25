import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateCoursePack } from "../server/content-validation.js";
import { publicQuestion } from "../server/grading.js";
import { resolveAudio } from "../server/audio.js";
const original = JSON.parse(
  readFileSync(
    new URL("../content/exams/packs/ibt-current-2026.json", import.meta.url),
  ),
);
const id = "ibt-current-2026-v1-u3-l1-q1-audio";
function fixture() {
  const p = structuredClone(original),
    q = p.lessons.flatMap((l) => l.questions).find((q) => q.kind === "choice");
  delete q.stimulusIds;
  q.audio = { assetId: id };
  return { p, q };
}
test("audio choices admit a declared asset and project only copied playback metadata", () => {
  const { p, q } = fixture();
  assert.equal(validateCoursePack(p, p.courseId), p);
  const captured = resolveAudio(id),
    out = publicQuestion({ ...q, audio: captured });
  assert.deepEqual(out.audio, {
    durationMs: captured.durationMs,
    synthetic: true,
  });
  assert.ok(!JSON.stringify(out).includes(captured.transcript[0].text));
  assert.ok(!JSON.stringify(out).includes(captured.sha256));
  out.audio.durationMs = 1;
  assert.notEqual(captured.durationMs, 1);
});
test("audio publisher rejects unknown or incompatible references without broadening existing schemas", () => {
  const changes = [
    (q) => (q.audio = { assetId: "unknown" }),
    (q) => (q.audio = null),
    (q) => (q.audio = { assetId: id, transcript: "leak" }),
    (q) => (q.audio = { assetId: id, src: "https://outside.invalid" }),
    (q) => (q.audio = { assetId: 23 }),
    (q) => (q.kind = "text"),
    (q) => (q.stimulusIds = [original.stimuli[0].id]),
  ];
  for (const change of changes) {
    const { p, q } = fixture();
    assert.equal(validateCoursePack(p, p.courseId), p);
    change(q);
    assert.throws(
      () => validateCoursePack(p, p.courseId),
      (e) => e.code === "CONTENT_PACK_INVALID",
      "Invalid audio reference must be rejected",
    );
  }
});
