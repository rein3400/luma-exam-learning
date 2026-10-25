import test from "node:test";
import assert from "node:assert/strict";
import { gradeAnswer, publicQuestion, answerLabel } from "../server/grading.js";
import { validateCoursePack } from "../server/content-validation.js";
function question() {
  return {
    id: "word-test-v1-q1",
    kind: "word",
    prompt: "Pulihkan kata dari konteks",
    source: "Students need a quiet {{word}} area for exam preparation.",
    completion: { prefix: "stu", missingLetters: 2 },
    accepted: ["study"],
    explanation: "Study describes the purpose of the area in this context.",
  };
}
function pack() {
  return {
    courseId: "word-test",
    revision: "v1",
    availability: "preview",
    coverageNote: "Original word-recovery preview.",
    provenance: "Original test fixture.",
    stimuli: [],
    units: [
      {
        id: "word-test-v1-u1",
        title: "Words",
        subtitle: "Recover in context",
        guide: "Read the context and restore the missing letters.",
        color: "blue",
      },
    ],
    lessons: [
      {
        id: "word-test-v1-l1",
        unitId: "word-test-v1-u1",
        title: "Context first",
        description: "A short word recovery.",
        objective: "Use grammar and meaning to restore a word.",
        competencyIds: ["LEX-01", "LEX-03"],
        questions: [question()],
      },
    ],
  };
}
test("real publisher admits a bounded word-recovery item", () => {
  const p = pack();
  assert.equal(validateCoursePack(p, "word-test"), p);
});
test("word publisher rejects ambiguous markers, leaked cue fields and mismatched key contracts", () => {
  const cases = [
    [
      "missing marker",
      (q) => (q.source = "No missing word is shown."),
      "word context",
    ],
    [
      "multiple markers",
      (q) => (q.source = "{{word}} then {{word}}"),
      "word context",
    ],
    [
      "too long context",
      (q) => (q.source = "x".repeat(12001) + "{{word}}"),
      "word context",
    ],
    [
      "private cue field",
      (q) => (q.completion.answer = "study"),
      "word completion",
    ],
    [
      "metadata on text",
      (q) => {
        q.kind = "text";
        q.source = "Copy study";
      },
      "completion on",
    ],
    ["uppercase key", (q) => (q.accepted = ["Study"]), "word key"],
    ["wrong prefix key", (q) => (q.accepted = ["staff"]), "word key"],
    ["non-letter key", (q) => (q.accepted = ["stud1"]), "word key"],
    ["wrong key length", (q) => (q.accepted = ["studies"]), "word key"],
    ["bad prefix", (q) => (q.completion.prefix = "s-tu"), "word completion"],
    [
      "fractional length",
      (q) => (q.completion.missingLetters = 1.5),
      "word completion",
    ],
    [
      "boolean length",
      (q) => (q.completion.missingLetters = true),
      "word completion",
    ],
    [
      "numeric string length",
      (q) => (q.completion.missingLetters = "2"),
      "word completion",
    ],
    [
      "excessive total",
      (q) => {
        q.completion = { prefix: "abcdefghijkl", missingLetters: 12 };
      },
      "word completion",
    ],
    [
      "word policy",
      (q) => (q.answerPolicy = { normalization: "case-space", maxWords: 1 }),
      "word schema",
    ],
    ["word options", (q) => (q.options = ["study", "staff"]), "options"],
    ["word tokens", (q) => (q.tokens = ["study"]), "tokens"],
  ];
  for (const [name, change, diagnostic] of cases) {
    assert.doesNotThrow(() => validateCoursePack(pack(), "word-test"));
    const p = pack();
    change(p.lessons[0].questions[0]);
    assert.throws(
      () => validateCoursePack(p, "word-test"),
      (e) =>
        e.code === "CONTENT_PACK_INVALID" && e.message.includes(diagnostic),
      name,
    );
  }
});
test("public word cue is copied without private answers and absent for other kinds", () => {
  const q = question();
  q.completion.privateAnswer = "study";
  const p = publicQuestion(q);
  assert.deepEqual(p.completion, { prefix: "stu", missingLetters: 2 });
  assert.equal(p.accepted, undefined);
  assert.equal(p.explanation, undefined);
  assert.equal(p.completion.privateAnswer, undefined);
  p.completion.prefix = "changed";
  assert.equal(q.completion.prefix, "stu");
  assert.equal(publicQuestion({ ...q, kind: "text" }).completion, undefined);
});
test("word grading requires a complete alphabetic word matching the fixed cue", () => {
  const q = question();
  for (const a of ["study", "STUDY", " study "])
    assert.equal(gradeAnswer(q, a), true);
  for (const a of [
    "study.",
    "stu dy",
    "stud",
    "studyy",
    "stud1",
    "dy",
    "study?",
    "stud-y",
    null,
    ["study"],
    { word: "study" },
  ])
    assert.equal(gradeAnswer(q, a), false, JSON.stringify(a));
  for (const completion of [
    undefined,
    null,
    {},
    [],
    { prefix: "STU", missingLetters: 2 },
    { prefix: "stu", missingLetters: "2" },
    { prefix: "stu", missingLetters: true },
    { prefix: "stu", missingLetters: 1.5 },
    { prefix: "stu", missingLetters: 0 },
    { prefix: "s", missingLetters: 20 },
    { prefix: "sta", missingLetters: 2 },
  ])
    assert.equal(
      gradeAnswer({ ...q, completion }, "study"),
      false,
      JSON.stringify(completion),
    );
  assert.equal(answerLabel(q), "study");
});
