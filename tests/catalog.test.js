import test from "node:test";
import assert from "node:assert/strict";
import { examCourses } from "../server/catalog.js";
test("catalog preserves every confirmed exam profile without inventing availability", () => {
  assert.deepEqual(
    examCourses.map((c) => c.id).sort(),
    [
      "ibt-current-2026",
      "ielts-academic",
      "ielts-general-training",
      "itp-level-1",
      "itp-level-2",
      "itp-speaking-digital",
      "toeic-lr",
      "toeic-speaking",
      "toeic-writing",
    ].sort(),
  );
  assert.deepEqual([...new Set(examCourses.map((c) => c.family))].sort(), [
    "ibt",
    "ielts",
    "itp",
    "toeic",
  ]);
  for (const c of examCourses) {
    assert.ok(c.name && c.description && c.coverageNote);
    assert.ok(c.roadmap.length >= 3);
    assert.ok(["planned", "preview"].includes(c.availability));
    if (c.availability === "planned") assert.equal(c.lessons.length, 0);
  }
});
