import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { examCourses } from "../server/catalog.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
function expansion(id) {
  const c = examCourses.find((c) => c.id === id);
  assert.ok(c);
  const unit = c.units.find((u) => u.id === `${id}-v1-u2`);
  assert.ok(unit, `Missing ${id} expansion unit`);
  const lessons = c.lessons.filter((l) => l.unitId === unit.id);
  assert.equal(lessons.length, 4);
  assert.ok(lessons.every((l) => l.questions.length === 6));
  const qs = lessons.flatMap((l) => l.questions);
  assert.equal(qs.length, 24);
  assert.equal(new Set(qs.map((q) => q.id)).size, 24);
  for (const l of lessons) {
    assert.ok(l.questions.some((q) => q.kind === "evidence"));
    assert.ok(l.questions.some((q) => q.kind === "text"));
  }
  for (const q of qs) {
    assert.equal(publicQuestion(q).accepted, undefined);
    assert.equal(publicQuestion(q).explanation, undefined);
    for (const a of q.accepted) assert.equal(gradeAnswer(q, a), true, q.id);
    if (q.options)
      for (const a of q.options.filter((a) => !q.accepted.includes(a)))
        assert.equal(gradeAnswer(q, a), false, q.id);
    if (q.kind === "text") {
      assert.match(
        q.source,
        /from the passage|from the notice|from the update|from the manager|from the response/,
      );
      for (const a of q.accepted)
        assert.ok(
          q.stimuli.some((s) => s.body.toLowerCase().includes(a.toLowerCase())),
          q.id,
        );
    }
  }
  assert.ok(
    qs.every((q) => !q.audio),
    "The original IELTS expansion remains Reading",
  );
  assert.match(
    c.coverageNote,
    /dua lesson Listening dengan jawaban ketik satu kata/,
  );
  assert.match(
    c.coverageNote,
    /Writing, Speaking dan prediksi band belum tersedia/,
  );
  return { c, unit, lessons, qs };
}
test("Academic expands into evidence limits, paragraph purpose, writer views and historical transfer", () => {
  const { unit, lessons } = expansion("ielts-academic");
  assert.equal(unit.title, "Membaca di balik klaim");
  assert.deepEqual(
    lessons.map((l) => l.title),
    [
      "Perubahan bukan penyebab",
      "Judul yang benar-benar merangkum",
      "Penulis setuju sampai batas mana?",
      "Jejak sejarah yang belum lengkap",
    ],
  );
  assert.deepEqual(lessons[0].questions[0].accepted, ["True"]);
  assert.deepEqual(lessons[0].questions[2].accepted, ["False"]);
  assert.deepEqual(lessons[0].questions[4].accepted, ["Not Given"]);
  const views = [
    lessons[2].questions[0],
    lessons[2].questions[2],
    lessons[2].questions[4],
  ];
  assert.deepEqual(
    views.map((q) => q.accepted[0]),
    ["Yes", "No", "Not Given"],
  );
  for (const q of views) {
    assert.deepEqual(q.options, ["Yes", "No", "Not Given"]);
    assert.equal(q.prompt, "Yes, No, atau Not Given?");
  }
  assert.deepEqual(lessons[3].questions[2].accepted, ["Not Given"]);
});
test("General Training expands into conditions, partial updates, approval scope and optional replacement", () => {
  const { unit, lessons, qs } = expansion("ielts-general-training");
  assert.equal(unit.title, "Aturan berubah, keputusan tepat");
  assert.deepEqual(
    lessons.map((l) => l.title),
    [
      "Meminjam bukan tanpa syarat",
      "Perubahan yang hanya sebagian",
      "Diterima belum berarti disetujui",
      "Pilihan baru, tindakan berbeda",
    ],
  );
  assert.deepEqual(lessons[0].questions[0].accepted, ["False"]);
  assert.deepEqual(lessons[0].questions[4].accepted, ["True"]);
  assert.deepEqual(lessons[1].questions[0].accepted, ["Wednesday at 07:00"]);
  assert.deepEqual(lessons[1].questions[2].accepted, ["False"]);
  assert.deepEqual(lessons[2].questions[0].accepted, ["Monday only"]);
  assert.deepEqual(lessons[2].questions[2].accepted, ["False"]);
  assert.deepEqual(lessons[3].questions[0].accepted, [
    "Automatic refund of the walking-tour payment by the following Wednesday",
  ]);
  assert.deepEqual(lessons[3].questions[2].accepted, ["False"]);
  const academicBodies = new Set(
    expansion("ielts-academic").qs.flatMap((q) => q.stimuli.map((s) => s.body)),
  );
  for (const q of qs)
    for (const s of q.stimuli)
      assert.equal(
        academicBodies.has(s.body),
        false,
        "The two branches must not relabel the same source",
      );
});
test("renewal gap accepts the explicitly stated clock time as well as its two-word label", () => {
  const q = expansion("ielts-general-training").lessons[0].questions[3];
  assert.equal(
    gradeAnswer(q, "18:00"),
    true,
    "The notice states the closing time explicitly",
  );
  assert.equal(gradeAnswer(q, "closing time"), true);
  assert.equal(gradeAnswer(q, "10:00"), false);
  assert.match(q.source, /copy the closing time exactly as shown/);
});
test("street evidence asks for the assigned day, not the exception also identified by another sentence", () => {
  const q = expansion("ielts-general-training").lessons[1].questions[1];
  assert.match(
    q.source,
    /gives the paper-collection day assigned specifically to Hill Lane/,
  );
  const answer = q.stimuli
    .flatMap((s) => s.sentences)
    .find((s) => s.id === q.accepted[0]);
  assert.match(answer.text, /Thursday at 07:00/);
});
test("Academic paragraph transfer does not claim cross-document or visual coverage", () => {
  const l = expansion("ielts-academic").lessons[3];
  assert.equal(
    l.competencyIds.includes("READ-04"),
    false,
    "Three paragraph blocks are not three independent source documents",
  );
  assert.ok(l.competencyIds.includes("READ-03"));
});
test("every v1.2 published pack retains its original objects and IDs", () => {
  const fixture = new URL("./fixtures/published-exams-v1.2/", import.meta.url);
  const files = readdirSync(fixture).filter((f) => f.endsWith(".json"));
  assert.equal(files.length, 6);
  for (const f of files) {
    const old = JSON.parse(readFileSync(new URL(f, fixture), "utf8"));
    const current = JSON.parse(
      readFileSync(
        new URL("../content/exams/packs/" + f, import.meta.url),
        "utf8",
      ),
    );
    for (const key of ["stimuli", "units", "lessons"])
      assert.deepEqual(
        current[key].slice(0, old[key].length),
        old[key],
        `${f}:${key}`,
      );
    assert.equal(current.courseId, old.courseId);
    assert.equal(current.revision, old.revision);
  }
});
