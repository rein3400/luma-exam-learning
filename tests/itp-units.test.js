import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { examCourses } from "../server/catalog.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
function expanded(cid) {
  const course = examCourses.find((c) => c.id === cid),
    unit = course.units.find((u) => u.id === cid + "-v1-u2");
  assert.ok(unit, `Missing ${cid} unit`);
  const lessons = course.lessons.filter((l) => l.unitId === unit.id);
  assert.equal(lessons.length, 4);
  const qs = lessons.flatMap((l) => l.questions);
  assert.equal(qs.length, 24);
  assert.equal(new Set(qs.map((q) => q.id)).size, 24);
  assert.ok(lessons.every((l) => l.questions.length === 6));
  const kinds = new Set(qs.map((q) => q.kind));
  assert.deepEqual([...kinds].sort(), [
    "arrange",
    "choice",
    "evidence",
    "text",
  ]);
  const positions = new Set();
  for (const q of qs) {
    const pub = publicQuestion(q);
    assert.equal(pub.accepted, undefined);
    assert.equal(pub.explanation, undefined);
    for (const a of q.accepted) {
      const answer = q.kind === "arrange" ? a.split(/\s+/) : a;
      assert.equal(gradeAnswer(q, answer), true, q.id);
      if (q.kind === "arrange") {
        assert.equal(gradeAnswer(q, [...answer].reverse()), false, q.id);
        assert.equal(gradeAnswer(q, answer.slice(1)), false, q.id);
      }
    }
    if (q.options)
      for (const a of q.options.filter((a) => !q.accepted.includes(a)))
        assert.equal(gradeAnswer(q, a), false, q.id);
    if (q.kind === "choice") positions.add(q.options.indexOf(q.accepted[0]));
    if (q.kind === "text") {
      assert.equal(q.answerPolicy.maxWords, 1);
      assert.match(q.source, /Copy|Salin/);
      assert.equal(gradeAnswer(q, "unrelated extra words"), false, q.id);
    }
  }
  assert.ok(
    positions.size >= 3,
    "Correct choices must not all occupy one predictable position",
  );
  assert.match(course.coverageNote, /Listening awal/);
  assert.match(course.coverageNote, /belum section lengkap/);
  return { course, unit, lessons, qs };
}
test("ITP Level2 extends habits into completed events, plans and narrative transfer", () => {
  const { unit, lessons } = expanded("itp-level-2");
  assert.equal(unit.title, "Dari rutinitas ke cerita");
  assert.deepEqual(
    lessons.map((l) => l.title),
    [
      "Kebiasaan dan bentuk dasar",
      "Kemarin berarti sudah terjadi",
      "Rencana belum kejadian",
      "Waktu membuat cerita masuk akal",
    ],
  );
  assert.deepEqual(lessons[0].questions[1].accepted, ["work"]);
  assert.deepEqual(lessons[1].questions[1].accepted, ["miss"]);
  assert.deepEqual(lessons[2].questions[0].accepted, ["start"]);
});
test("ITP Level1 develops relative clauses, connectors, embedded questions and archive transfer", () => {
  const { unit, lessons } = expanded("itp-level-1");
  assert.equal(unit.title, "Klausa yang saling terhubung");
  assert.deepEqual(
    lessons.map((l) => l.title),
    [
      "Klausa tambahan bukan kalimat utama",
      "Kalimat lengkap, pasangan tepat",
      "Pertanyaan di dalam kalimat",
      "Kalimat rumit, pesan tetap jelas",
    ],
  );
  assert.deepEqual(lessons[0].questions[0].accepted, ["leads"]);
  assert.deepEqual(lessons[1].questions[0].accepted, ["Although"]);
  assert.deepEqual(lessons[1].questions[1].accepted, ["despite"]);
  assert.deepEqual(lessons[2].questions[0].accepted, [
    "the equipment was stored",
  ]);
  assert.deepEqual(lessons[2].questions[3].accepted, ["whether"]);
});
test("archive unknown-detail contrast keeps the stated appointment-request requirement explicit", () => {
  const q = expanded("itp-level-1").lessons[3].questions[4];
  assert.ok(
    q.options.includes(
      "Whether visitors must request an appointment to inspect originals.",
    ),
    "Do not silently turn a stated request requirement into an unstated confirmation requirement",
  );
  assert.deepEqual(q.accepted, ["When the full catalogue will be released."]);
  assert.match(q.stimuli[0].body, /visitors must request an appointment/);
});
test("all v1.3 published objects survive the appended ITP units unchanged", () => {
  const dir = new URL("./fixtures/published-exams-v1.3/", import.meta.url),
    files = readdirSync(dir).filter((f) => f.endsWith(".json"));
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
