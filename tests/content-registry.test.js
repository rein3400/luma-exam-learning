import test from "node:test";
import assert from "node:assert/strict";
import { validateCoursePack } from "../server/content-validation.js";
export function validPack() {
  return {
    courseId: "test-course",
    revision: "v1",
    availability: "preview",
    coverageNote: "Original text-only preview.",
    provenance: "original-authoring-self-checked",
    stimuli: [],
    units: [
      {
        id: "test-course-v1-u1",
        title: "Grammar",
        subtitle: "Head subjects",
        guide: "Find the head subject before choosing the verb.",
        color: "green",
      },
    ],
    lessons: [
      {
        id: "test-course-v1-u1-l1",
        unitId: "test-course-v1-u1",
        title: "Agreement",
        description: "Choose the matching verb.",
        objective: "Identify the head subject.",
        competencyIds: ["LEX-02"],
        questions: [
          {
            id: "test-course-v1-u1-l1-q1",
            kind: "choice",
            prompt: "Choose the verb",
            source: "The list ___ here.",
            options: ["is", "are"],
            accepted: ["is"],
            explanation: "List is singular; it takes is.",
          },
        ],
      },
    ],
  };
}
test("a preview pack admits a valid control but rejects a key outside its options", () => {
  assert.doesNotThrow(() => validateCoursePack(validPack(), "test-course"));
  const bad = validPack();
  bad.lessons[0].questions[0].accepted = ["was"];
  assert.throws(
    () => validateCoursePack(bad, "test-course"),
    /answer|key|accepted/i,
  );
});
const invalidCases = [
  [
    "course identity",
    (p) => {
      p.courseId = "other-course";
    },
    /course|identity/i,
  ],
  [
    "duplicate question id",
    (p) =>
      p.lessons[0].questions.push(structuredClone(p.lessons[0].questions[0])),
    /duplicate/i,
  ],
  [
    "unknown unit reference",
    (p) => {
      p.lessons[0].unitId = "test-course-v1-missing";
    },
    /unit/i,
  ],
  [
    "unknown stimulus reference",
    (p) => {
      p.lessons[0].questions[0].stimulusIds = ["missing"];
    },
    /stimulus/i,
  ],
  [
    "unsupported activity",
    (p) => {
      p.lessons[0].questions[0].kind = "speaking";
    },
    /kind|activity/i,
  ],
  [
    "fake audio field",
    (p) => {
      p.lessons[0].questions[0].audioUrl = "missing.mp3";
    },
    /field|schema/i,
  ],
  [
    "missing explanation",
    (p) => {
      p.lessons[0].questions[0].explanation = "";
    },
    /explanation/i,
  ],
  [
    "invalid arrangement multiplicity",
    (p) => {
      const q = p.lessons[0].questions[0];
      delete q.options;
      q.kind = "arrange";
      q.tokens = ["I", "I", "read"];
      q.accepted = ["I read"];
    },
    /token|arrange/i,
  ],
  [
    "impossible short-answer limit",
    (p) => {
      const q = p.lessons[0].questions[0];
      delete q.options;
      q.kind = "text";
      q.accepted = ["north desk"];
      q.answerPolicy = { normalization: "case-space", maxWords: 1 };
    },
    /word|policy/i,
  ],
  [
    "unknown competency",
    (p) => {
      p.lessons[0].competencyIds = ["UNKNOWN-01"];
    },
    /competency/i,
  ],
  [
    "missing provenance",
    (p) => {
      p.provenance = "";
    },
    /provenance/i,
  ],
];
for (const [name, change, pattern] of invalidCases)
  test(`pack refuses ${name} through the real validator`, () => {
    const p = validPack();
    change(p);
    assert.throws(
      () => validateCoursePack(p, "test-course"),
      (e) => e.code === "CONTENT_PACK_INVALID" && pattern.test(e.message),
    );
  });
