import test from "node:test";
import assert from "node:assert/strict";
import { units, lessons } from "../server/content.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
test("authored course contains12 complete lessons and72 valid nonleaking challenges", () => {
  assert.equal(units.length, 4);
  assert.equal(lessons.length, 12);
  const ids = new Set();
  let count = 0;
  const kinds = new Set();
  for (const l of lessons) {
    assert.equal(l.questions.length, 6);
    for (const q of l.questions) {
      assert.equal(ids.has(q.id), false);
      ids.add(q.id);
      count++;
      kinds.add(q.kind);
      const answer =
        q.kind === "arrange" ? q.accepted[0].split(" ") : q.accepted[0];
      assert.equal(gradeAnswer(q, answer), true, q.id);
      assert.ok(q.explanation.length > 8);
      assert.ok(q.source.length > 0);
      const p = publicQuestion(q);
      assert.equal(p.accepted, undefined);
      assert.equal(p.explanation, undefined);
      if (q.kind === "choice") {
        assert.equal(new Set(q.options).size, 4);
        assert.ok(q.options.includes(q.accepted[0]));
      }
    }
  }
  assert.equal(count, 72);
  assert.deepEqual([...kinds].sort(), ["arrange", "choice", "text"]);
});
