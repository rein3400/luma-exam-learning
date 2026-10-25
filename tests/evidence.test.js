import test from "node:test";
import assert from "node:assert/strict";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
import { validateCoursePack } from "../server/content-validation.js";

function evidenceQuestion() {
  return {
    id: "test-course-v1-q1",
    kind: "evidence",
    prompt: "Pilih kalimat buktinya",
    source: "Which sentence states the paperwork deadline?",
    options: ["test-course-v1-s1", "test-course-v1-s2", "test-course-v1-s3"],
    accepted: ["test-course-v1-s2"],
    explanation:
      "The second sentence sets the paperwork deadline, not the departure time.",
    stimulusIds: ["test-course-v1-notice"],
  };
}
function stimulus() {
  return {
    id: "test-course-v1-notice",
    title: "Shipping notice",
    body: "The truck leaves at noon. Labels must arrive by eleven. Boxes may be collected tomorrow.",
    sentences: [
      { id: "test-course-v1-s1", text: "The truck leaves at noon." },
      { id: "test-course-v1-s2", text: "Labels must arrive by eleven." },
      { id: "test-course-v1-s3", text: "Boxes may be collected tomorrow." },
    ],
  };
}
function pack() {
  return {
    courseId: "test-course",
    revision: "v1",
    availability: "preview",
    coverageNote: "Original reading preview.",
    provenance: "Original internal fixture, not official content.",
    stimuli: [stimulus()],
    units: [
      {
        id: "test-course-v1-u1",
        title: "Evidence",
        subtitle: "Find the stated rule",
        guide: "Distinguish the paperwork cutoff from the departure time.",
        color: "orange",
      },
    ],
    lessons: [
      {
        id: "test-course-v1-l1",
        unitId: "test-course-v1-u1",
        title: "Paperwork first",
        description: "Read the shipping rule.",
        objective: "Locate the stated paperwork deadline.",
        competencyIds: ["READ-01"],
        questions: [evidenceQuestion()],
      },
    ],
  };
}

test("evidence grading requires the exact allowed segment identity", () => {
  const q = evidenceQuestion();
  assert.equal(gradeAnswer(q, "test-course-v1-s2"), true);
  for (const value of [
    "TEST-COURSE-V1-S2",
    " test-course-v1-s2 ",
    "test-course-v1-s2.",
    "test-course-v1-s1",
    "unrelated",
    null,
    ["test-course-v1-s2"],
    { id: "test-course-v1-s2" },
  ])
    assert.equal(gradeAnswer(q, value), false, JSON.stringify(value));
  assert.equal(
    gradeAnswer(
      { ...q, options: ["test-course-v1-s1", "test-course-v1-s3"] },
      "test-course-v1-s2",
    ),
    false,
  );
});

test("public evidence exposes copied source segments without private flags", () => {
  const s = stimulus();
  s.privateNote = "not-public";
  s.sentences[1].editorKey = true;
  const q = { ...evidenceQuestion(), stimuli: [s] };
  const p = publicQuestion(q);
  assert.deepEqual(p.stimuli[0].sentences, stimulus().sentences);
  assert.equal(p.accepted, undefined);
  assert.equal(p.explanation, undefined);
  assert.equal(p.stimuli[0].privateNote, undefined);
  assert.equal(p.stimuli[0].sentences[1].editorKey, undefined);
  p.stimuli[0].sentences[0].text = "client mutation";
  assert.equal(s.sentences[0].text, "The truck leaves at noon.");
  assert.equal(
    publicQuestion({ ...q, kind: "choice" }).stimuli[0].sentences,
    undefined,
  );
});

test("a segmented evidence pack is admitted through the real registry validator", () => {
  const p = pack();
  assert.doesNotThrow(() => validateCoursePack(p, "test-course"));
  assert.equal(validateCoursePack(p, "test-course"), p);
});

test("evidence segments must reconstruct the verbatim source body", () => {
  assert.doesNotThrow(() => validateCoursePack(pack(), "test-course"));
  const p = pack();
  p.stimuli[0].body = "Labels can arrive after the truck departs.";
  assert.throws(
    () => validateCoursePack(p, "test-course"),
    (e) =>
      e.code === "CONTENT_PACK_INVALID" && /reconstruct|body/.test(e.message),
  );
});

const badEvidenceReferences = [
  [
    "missing source references",
    (p) => {
      delete p.lessons[0].questions[0].stimulusIds;
    },
  ],
  [
    "unsegmented source",
    (p) => {
      delete p.stimuli[0].sentences;
    },
  ],
  [
    "incomplete selectable set",
    (p) => {
      p.lessons[0].questions[0].options.pop();
    },
  ],
  [
    "option from an unrelated source",
    (p) => {
      p.stimuli.push({
        id: "test-course-v1-unrelated",
        title: "Unrelated source",
        body: "The office closes at four.",
        sentences: [
          {
            id: "test-course-v1-unrelated-s1",
            text: "The office closes at four.",
          },
        ],
      });
      p.lessons[0].questions[0].options[0] = "test-course-v1-unrelated-s1";
    },
  ],
];
for (const [name, change] of badEvidenceReferences)
  test(`evidence registry rejects ${name}`, () => {
    assert.doesNotThrow(() => validateCoursePack(pack(), "test-course"));
    const p = pack();
    change(p);
    assert.throws(
      () => validateCoursePack(p, "test-course"),
      (e) => e.code === "CONTENT_PACK_INVALID" && /evidence/.test(e.message),
    );
  });
