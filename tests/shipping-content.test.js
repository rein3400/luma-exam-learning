import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { examCourses } from "../server/catalog.js";
const course = examCourses.find((c) => c.id === "toeic-lr");
test("Operasi Pengiriman has four progressive original lessons with in-document evidence", () => {
  const u = course.units.find((u) => u.id === "toeic-lr-v1-u2");
  assert.ok(u, "Operasi Pengiriman unit missing");
  assert.equal(u.title, "Operasi Pengiriman");
  const lessons = course.lessons.filter((l) => l.unitId === u.id);
  assert.deepEqual(
    lessons.map((l) => l.title),
    [
      "Label dulu, baru berangkat",
      "Berangkat cepat belum tentu cocok",
      "Harga awal bukan biaya akhir",
      "Perubahan terakhir sebelum pameran",
    ],
  );
  assert.deepEqual(
    lessons.map((l) => l.id),
    [
      "toeic-lr-v1-u2-l1",
      "toeic-lr-v1-u2-l2",
      "toeic-lr-v1-u2-l3",
      "toeic-lr-v1-u2-l4",
    ],
  );
  assert.ok(lessons.every((l) => l.questions.length === 6));
  const qs = lessons.flatMap((l) => l.questions);
  assert.equal(qs.length, 24);
  assert.equal(qs.filter((q) => q.kind === "evidence").length, 8);
  assert.equal(qs.filter((q) => q.kind === "text").length, 4);
  for (const q of qs.filter((q) => q.kind === "evidence")) {
    const sentences = q.stimuli.flatMap((s) => s.sentences);
    assert.equal(q.options.length, 6);
    assert.equal(sentences.length, 6);
    assert.ok(sentences.some((s) => s.id === q.accepted[0]));
  }
  assert.ok(
    qs.every((q) => !q.audio),
    "Shipping remains document Reading, not fake Listening",
  );
  assert.match(course.coverageNote, /Listening mikro/);
  assert.match(course.coverageNote, /bukan course Part 1–7/);
});
test("appending the shipping unit preserves every published TOEIC object and ID", () => {
  const old = JSON.parse(
    readFileSync(
      new URL("./fixtures/published-toeic-v1.1.json", import.meta.url),
      "utf8",
    ),
  );
  const current = JSON.parse(
    readFileSync(
      new URL("../content/exams/packs/toeic-lr.json", import.meta.url),
      "utf8",
    ),
  );
  for (const key of ["stimuli", "units", "lessons"])
    assert.deepEqual(current[key].slice(0, old[key].length), old[key], key);
  assert.equal(current.courseId, old.courseId);
  assert.equal(current.revision, old.revision);
});
test("shipping quotations use an explicit separate crate for each stand", () => {
  const lesson = course.lessons.find((l) => l.id === "toeic-lr-v1-u2-l3");
  const docs = lesson.questions[0].stimuli;
  assert.match(
    docs[0].body,
    /Each of the four stands needs its own protective crate/,
  );
  const totals = docs[1].sentences.slice(0, 2).map((s) => {
    const m = s.text.match(
      /charges (\d+) dollars for transport plus (\d+) dollars per crate/,
    );
    assert.ok(m);
    return Number(m[1]) + 4 * Number(m[2]);
  });
  assert.deepEqual(totals, [80, 84]);
  assert.deepEqual(lesson.questions[0].accepted, ["Cedar Freight"]);
  assert.deepEqual(lesson.questions[3].accepted, ["80 dollars"]);
  assert.match(
    docs[1].sentences[2].text,
    /does not deliver until 09:00 on Friday/,
  );
});
test("the requested delivery window matches the carrier promise without an inferred interval boundary", () => {
  const lesson = course.lessons.find((l) => l.id === "toeic-lr-v1-u2-l1"),
    q = lesson.questions[2];
  assert.match(
    q.stimuli[0].body,
    /The customer has requested delivery on Wednesday afternoon\./,
  );
  assert.match(q.source, /requested delivery window/);
  const accepted = q.stimuli
    .flatMap((s) => s.sentences)
    .find((s) => s.id === q.accepted[0]);
  assert.equal(
    accepted.text,
    "Standard deliveries collected on Tuesday arrive on Wednesday afternoon.",
  );
});
test("word-copy answers explicitly request document wording rather than unstated synonym grading", () => {
  const qs = course.lessons
    .filter((l) => l.unitId === "toeic-lr-v1-u2")
    .flatMap((l) => l.questions)
    .filter((q) => q.kind === "text" && q.source.includes("Use no more than"));
  assert.equal(qs.length, 3);
  for (const q of qs) {
    assert.match(q.source, /words from the documents/);
    for (const answer of q.accepted)
      assert.ok(
        q.stimuli.some((s) =>
          s.body.toLowerCase().includes(answer.toLowerCase()),
        ),
        q.id,
      );
  }
});
