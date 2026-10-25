import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as validation from "../server/content-validation.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
import { resolveAudio } from "../server/audio.js";
const aid = "ibt-current-2026-v1-u3-l1-q2-audio";
function fixture() {
  const p = JSON.parse(
      readFileSync(
        new URL(
          "../content/exams/packs/ibt-current-2026.json",
          import.meta.url,
        ),
      ),
    ),
    q = p.lessons.flatMap((l) => l.questions).find((q) => q.kind === "choice");
  for (const k of ["options", "tokens", "completion", "stimulusIds"])
    delete q[k];
  Object.assign(q, {
    kind: "text",
    prompt: "Complete the note. Write ONE WORD ONLY that you hear.",
    source: "Notebook colour: ______",
    audio: { assetId: aid },
    answerPolicy: { normalization: "case-space", maxWords: 1 },
    accepted: ["blue"],
    explanation: "Blue adalah warna notebook yang disebutkan.",
  });
  return { p, q };
}
test("bounded typed audio admits a real one-word source without exposing its script or key", () => {
  const { p, q } = fixture();
  assert.doesNotThrow(
    () => validation.validateCoursePack(p, p.courseId),
    "Missing bounded typed-audio admission",
  );
  const captured = resolveAudio(aid),
    out = publicQuestion({ ...q, audio: captured });
  assert.deepEqual(out.answerPolicy, {
    normalization: "case-space",
    maxWords: 1,
  });
  assert.deepEqual(out.audio, {
    durationMs: captured.durationMs,
    synthetic: true,
  });
  assert.ok(!JSON.stringify(out).includes(captured.transcript[0].text));
  assert.ok(!JSON.stringify(out).includes("blue"));
  assert.ok(!JSON.stringify(out).includes(captured.sha256));
  out.answerPolicy.maxWords = 2;
  out.audio.durationMs = 1;
  assert.equal(q.answerPolicy.maxWords, 1);
  assert.notEqual(captured.durationMs, 1);
  for (const a of ["blue", " BLUE ", "\tBlue\n"])
    assert.equal(gradeAnswer(q, a), true);
  for (const a of [
    "blue.",
    "blu",
    "the blue",
    "blue notebook",
    "",
    [],
    {},
    null,
  ])
    assert.equal(gradeAnswer(q, a), false);
});
test("typed audio requires its explicit one-word case-space policy", () => {
  for (const change of [
    (q) => delete q.answerPolicy,
    (q) => (q.answerPolicy = null),
    (q) => (q.answerPolicy = { normalization: "case-space", maxWords: 2 }),
    (q) => (q.answerPolicy = { normalization: "case-space", maxWords: "1" }),
    (q) => (q.answerPolicy = { normalization: "loose", maxWords: 1 }),
    (q) =>
      (q.answerPolicy = {
        normalization: "case-space",
        maxWords: 1,
        ignoreSpelling: true,
      }),
  ]) {
    const { p, q } = fixture();
    validation.validateCoursePack(p, p.courseId);
    change(q);
    assert.throws(
      () => validation.validateCoursePack(p, p.courseId),
      (e) => e.code === "CONTENT_PACK_INVALID",
      "Missing mandatory bounded audio text policy",
    );
  }
});
test("spoken-word boundaries exclude substrings possessives compounds and nonalphabetic keys", () => {
  assert.equal(
    typeof validation.containsSpokenWord,
    "function",
    "Missing complete spoken-word boundary",
  );
  const f = validation.containsSpokenWord;
  for (const speech of [
    "The notebook is blue.",
    "BLUE, not red.",
    "A blue?",
    "The notebook is ｂｌｕｅ.",
  ])
    assert.equal(f(speech, "blue"), true);
  assert.equal(f("A BLUE notebook.", "Blue"), true);
  for (const speech of [
    "blueberry",
    "éblue",
    "blue9",
    "blue_green",
    "blue's",
    "blue’s",
    "blue-green",
    "blue\u0301",
    "The notebook is red.",
  ])
    assert.equal(f(speech, "blue"), false, speech);
  for (const key of ["", "blue.", "blue green", "blue-green", "9", null, {}])
    assert.equal(f("blue green 9", key), false);
  assert.equal(f(null, "blue"), false);
});
test("typed audio publisher binds every key to a complete word in its actual captured script", () => {
  for (const key of ["blue", "Blue", "notebook", "desk"]) {
    const { p, q } = fixture();
    q.accepted = [key];
    assert.equal(validation.validateCoursePack(p, p.courseId), p);
  }
  for (const key of [
    "bl",
    "book",
    "notebooks",
    "red",
    "blue.",
    "blue notebook",
    "blue-notebook",
  ]) {
    const { p, q } = fixture();
    q.accepted = [key];
    assert.throws(
      () => validation.validateCoursePack(p, p.courseId),
      (e) => e.code === "CONTENT_PACK_INVALID",
      "Missing heard-word key guard: " + key,
    );
  }
  const { p, q } = fixture();
  q.audio.assetId = "toeic-lr-v1-u3-l2-q2-audio";
  q.accepted = ["today"];
  assert.throws(
    () => validation.validateCoursePack(p, p.courseId),
    (e) => e.code === "CONTENT_PACK_INVALID",
    "Possessive fragments are not complete source words",
  );
});
