import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { examCourses } from "../server/catalog.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
test("iBT expands word recovery into everyday, academic and response-building contexts", () => {
  const c = examCourses.find((c) => c.id === "ibt-current-2026"),
    u = c.units.find((u) => u.id === "ibt-current-2026-v1-u2");
  assert.ok(u, "Missing iBT word-recovery unit");
  assert.equal(u.title, "Kata pulih, pesan terbaca");
  const ls = c.lessons.filter((l) => l.unitId === u.id);
  assert.deepEqual(
    ls.map((l) => l.title),
    [
      "Potongan kata, konteks utuh",
      "Pesan kampus: tujuan dan tindakan",
      "Gagasan akademik dan fungsinya",
      "Rangkai respons dari informasi",
    ],
  );
  assert.equal(ls.length, 4);
  assert.ok(ls.every((l) => l.questions.length === 6));
  const qs = ls.flatMap((l) => l.questions);
  assert.equal(qs.length, 24);
  assert.equal(new Set(qs.map((q) => q.id)).size, 24);
  assert.equal(qs.filter((q) => q.kind === "word").length, 9);
  for (const q of qs) {
    const pub = publicQuestion(q);
    assert.equal(pub.accepted, undefined);
    assert.equal(pub.explanation, undefined);
    for (const a of q.accepted)
      assert.equal(
        gradeAnswer(q, q.kind === "arrange" ? a.split(/\s+/) : a),
        true,
        q.id,
      );
    if (q.options)
      for (const a of q.options.filter((a) => !q.accepted.includes(a)))
        assert.equal(gradeAnswer(q, a), false, q.id);
    if (q.kind === "word") {
      assert.equal(q.stimulusIds, undefined);
      for (const a of q.accepted) {
        assert.equal(q.source.toLowerCase().includes(a), false, q.id);
        assert.equal(gradeAnswer(q, a + "."), false);
        assert.equal(
          gradeAnswer(q, a.slice(q.completion.prefix.length)),
          false,
        );
      }
      assert.deepEqual(pub.completion, q.completion);
    }
  }
});
test("shipped word contexts distinguish ordinary competing completions", () => {
  const c = examCourses.find((c) => c.id === "ibt-current-2026");
  const bus = c.lessons[2].questions[3],
    revision = c.lessons[3].questions[4],
    parts = c.lessons[4].questions[4];
  assert.match(bus.source, /describe the bus service as/);
  assert.deepEqual(revision.accepted, ["revision"]);
  assert.deepEqual(revision.completion, { prefix: "revi", missingLetters: 4 });
  assert.match(revision.source, /updated version/);
  assert.deepEqual(parts.completion, { prefix: "compon", missingLetters: 4 });
  assert.equal(gradeAnswer(parts, "composites"), false);
});
test("iBT response builder states the fixed question opening", () => {
  const q = examCourses.find((c) => c.id === "ibt-current-2026").lessons[5]
    .questions[3];
  assert.match(q.source, /Start with Could you tell me/);
});
test("iBT closed copy response states a consecutive phrase boundary", () => {
  const q = examCourses.find((c) => c.id === "ibt-current-2026").lessons[5]
    .questions[5];
  assert.match(q.source, /one or two consecutive words/);
  assert.deepEqual(q.accepted, ["revision checklist", "checklist"]);
});
test("iBT dependency paraphrase does not introduce a new modal obligation", () => {
  const q = examCourses.find((c) => c.id === "ibt-current-2026").lessons[4]
    .questions[5];
  assert.doesNotMatch(q.accepted[0], /\bshould\b/i);
  assert.equal(gradeAnswer(q, q.accepted[0]), true);
});
test("all v1.4 published exam objects and IDs remain identical after iBT extension", () => {
  const dir = new URL("./fixtures/published-exams-v1.4/", import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  assert.equal(files.length, 6);
  for (const f of files) {
    const old = JSON.parse(readFileSync(new URL(f, dir), "utf8")),
      now = JSON.parse(
        readFileSync(
          new URL("../content/exams/packs/" + f, import.meta.url),
          "utf8",
        ),
      );
    for (const k of ["stimuli", "units", "lessons"])
      assert.deepEqual(now[k].slice(0, old[k].length), old[k], `${f}:${k}`);
    assert.equal(now.courseId, old.courseId);
    assert.equal(now.revision, old.revision);
  }
});
