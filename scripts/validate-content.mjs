import assert from "node:assert/strict";
import {
  examCourses,
  legacyCourse,
  allCourses,
  publicCourse,
} from "../server/catalog.js";
import {
  gradeAnswer,
  publicQuestion,
  normalizeAnswer,
} from "../server/grading.js";
const ids = new Set(),
  fingerprints = new Set();
for (const c of allCourses) {
  assert.ok(!ids.has(c.id), `Duplicate course: ${c.id}`);
  ids.add(c.id);
  if (c.availability === "planned")
    assert.equal(
      c.lessons.length,
      0,
      "Planned courses must not advertise playable lessons",
    );
  const projection = publicCourse(c);
  assert.ok(!JSON.stringify(projection).includes('"accepted"'));
  for (const l of c.lessons) {
    assert.ok(!ids.has(l.id), `Duplicate lesson: ${l.id}`);
    ids.add(l.id);
    assert.ok(l.questions.length > 0);
    for (const q of l.questions) {
      assert.ok(!ids.has(q.id), `Duplicate question: ${q.id}`);
      ids.add(q.id);
      const sentenceText = new Map(
        (q.stimuli ?? [])
          .flatMap((s) => s.sentences ?? [])
          .map((s) => [s.id, s.text]),
      );
      const contentValue = (value) =>
        q.kind === "evidence" ? sentenceText.get(value) : value;
      const key = JSON.stringify([
        q.kind,
        q.prompt,
        q.source,
        q.stimuli?.map((s) => s.body) ?? [],
        q.audio
          ? normalizeAnswer(q.audio.transcript.map((t) => t.text).join(" "))
          : null,
        [...(q.options ?? [])].map(contentValue).sort(),
        [...q.accepted].map(contentValue).sort(),
      ]);
      assert.ok(
        !fingerprints.has(key),
        `Duplicate contextual question: ${q.id}`,
      );
      fingerprints.add(key);
      for (const answer of q.accepted)
        assert.equal(
          gradeAnswer(q, q.kind === "arrange" ? answer.split(/\s+/) : answer),
          true,
          `Invalid key: ${q.id}`,
        );
      if (q.kind === "choice" || q.kind === "evidence")
        for (const wrong of q.options.filter((o) => !q.accepted.includes(o)))
          assert.equal(
            gradeAnswer(q, wrong),
            false,
            `Invalid distractor: ${q.id}`,
          );
      const p = publicQuestion(q);
      assert.equal(p.accepted, undefined);
      assert.equal(p.explanation, undefined);
    }
  }
}
const previews = examCourses.filter((c) => c.availability === "preview");
console.log(
  JSON.stringify(
    {
      verifiedAt: new Date().toISOString(),
      scope:
        "Schema, references, unique contextual items, real-grader keys and public projection; not pedagogical approval or official score calibration",
      examProfiles: examCourses.length,
      previewProfiles: previews.length,
      plannedProfiles: examCourses.filter((c) => c.availability === "planned")
        .length,
      previewLessons: previews.reduce((n, c) => n + c.lessons.length, 0),
      previewQuestions: previews.reduce(
        (n, c) => n + c.lessons.reduce((s, l) => s + l.questions.length, 0),
        0,
      ),
      audioQuestions: previews
        .flatMap((c) => c.lessons)
        .flatMap((l) => l.questions)
        .filter((q) => q.audio).length,
      typedAudioQuestions: previews
        .flatMap((c) => c.lessons)
        .flatMap((l) => l.questions)
        .filter((q) => q.audio && q.kind === "text").length,
      distinctAudioClips: new Set(
        previews
          .flatMap((c) => c.lessons)
          .flatMap((l) => l.questions)
          .filter((q) => q.audio)
          .map((q) => q.audio.sha256),
      ).size,
      legacyQuestions: legacyCourse.lessons.reduce(
        (n, l) => n + l.questions.length,
        0,
      ),
      profiles: examCourses.map((c) => publicCourse(c)),
      fullCurriculumClaimed: false,
      independentPedagogicalApproval: false,
    },
    null,
    2,
  ),
);
