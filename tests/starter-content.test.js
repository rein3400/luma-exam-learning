import test from "node:test";
import assert from "node:assert/strict";
import { examCourses } from "../server/catalog.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
test("six genuine preview profiles contain complete original starter lessons without fake media", () => {
  const ready = examCourses.filter((c) => c.availability === "preview");
  assert.deepEqual(
    ready.map((c) => c.id).sort(),
    [
      "itp-level-1",
      "itp-level-2",
      "ibt-current-2026",
      "toeic-lr",
      "ielts-academic",
      "ielts-general-training",
    ].sort(),
  );
  const ids = [],
    fingerprints = [];
  for (const c of ready) {
    assert.equal(c.units.length, 3);
    assert.equal(c.lessons.length, 8);
    assert.match(c.coverageNote, /pratinjau|starter/i);
    for (const l of c.lessons) {
      assert.equal(l.questions.length, 6);
      assert.equal(l.courseId, c.id);
      assert.ok(l.objective);
      for (const q of l.questions) {
        ids.push(q.id);
        assert.ok(q.explanation.length > 20);
        const p = publicQuestion(q);
        assert.equal(p.accepted, undefined);
        assert.equal(p.explanation, undefined);
        for (const a of q.accepted)
          assert.equal(
            gradeAnswer(q, q.kind === "arrange" ? a.split(/\s+/) : a),
            true,
            q.id,
          );
        if (q.kind === "choice" || q.kind === "evidence")
          for (const a of q.options.filter((x) => !q.accepted.includes(x)))
            assert.equal(gradeAnswer(q, a), false, q.id);
        else
          assert.equal(
            gradeAnswer(
              q,
              q.kind === "arrange"
                ? q.accepted[0].split(/\s+/).reverse()
                : "__WRONG__",
            ),
            false,
            q.id,
          );
        const sentenceText = new Map(
          (q.stimuli ?? [])
            .flatMap((s) => s.sentences ?? [])
            .map((s) => [s.id, s.text]),
        );
        const meaning = (value) =>
          q.kind === "evidence" ? sentenceText.get(value) : value;
        fingerprints.push(
          JSON.stringify([
            q.kind,
            q.prompt,
            q.source,
            q.stimuli?.map((s) => s.body) ?? [],
            q.audio?.transcript.map((t) => t.text) ?? [],
            [...(q.options ?? [])].map(meaning).sort(),
            [...q.accepted].map(meaning).sort(),
          ]),
        );
      }
    }
  }
  assert.equal(ids.length, 288);
  assert.equal(new Set(ids).size, 288);
  assert.equal(new Set(fingerprints).size, 288);
  for (const id of [
    "itp-speaking-digital",
    "toeic-speaking",
    "toeic-writing",
  ]) {
    const c = examCourses.find((c) => c.id === id);
    assert.equal(c.availability, "planned");
    assert.equal(c.lessons.length, 0);
  }
});
