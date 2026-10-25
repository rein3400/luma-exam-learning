import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { findCourse } from "../server/catalog.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
import { defaultAudioStore } from "../server/audio.js";
function verify(cid, titles) {
  const c = findCourse(cid),
    uid = cid + "-v1-u3";
  assert.ok(
    c.units.find((u) => u.id === uid),
    "Missing " + cid + " Listening unit",
  );
  const ls = c.lessons.filter((l) => l.unitId === uid);
  assert.equal(ls.length, 2);
  assert.deepEqual(
    ls.map((l) => l.title),
    titles,
  );
  const hashes = new Set(),
    scripts = new Set();
  for (const l of ls) {
    assert.equal(l.questions.length, 6);
    for (const q of l.questions) {
      assert.equal(q.kind, "choice");
      assert.equal(q.options.length, 4);
      assert.equal(q.accepted.length, 1);
      const bytes = readFileSync(defaultAudioStore.fileFor(q.audio));
      assert.equal(
        createHash("sha256").update(bytes).digest("hex"),
        q.audio.sha256,
      );
      hashes.add(q.audio.sha256);
      scripts.add(q.audio.transcript.map((t) => t.text).join(" "));
      for (const o of q.options)
        assert.equal(gradeAnswer(q, o), o === q.accepted[0]);
      const pub = publicQuestion(q),
        encoded = JSON.stringify(pub);
      assert.deepEqual(pub.audio, {
        durationMs: q.audio.durationMs,
        synthetic: true,
      });
      assert.equal(pub.accepted, undefined);
      assert.ok(!encoded.includes(q.audio.sha256));
      for (const t of q.audio.transcript) {
        if (t.speaker === "Narrator") assert.equal(t.text, q.source);
        else assert.ok(!encoded.includes(t.text));
      }
    }
  }
  assert.equal(hashes.size, 12);
  assert.equal(scripts.size, 12);
  const before = JSON.parse(
      readFileSync(
        new URL(
          "./fixtures/runtime-v1.9/content/exams/packs/" + cid + ".json",
          import.meta.url,
        ),
      ),
    ),
    now = JSON.parse(
      readFileSync(
        new URL("../content/exams/packs/" + cid + ".json", import.meta.url),
      ),
    );
  for (const key of ["units", "lessons", "stimuli"])
    assert.deepEqual(now[key].slice(0, before[key].length), before[key]);
}
test("ITP Level2 Listening adds statement meaning and short conversation lessons", () =>
  verify("itp-level-2", [
    "Tangkap makna kalimat pendek",
    "Ikuti percakapan sampai tuntas",
  ]));
test("ITP Level1 Listening adds supported implications and short talks", () =>
  verify("itp-level-1", [
    "Maksudnya tidak selalu langsung",
    "Pisahkan pesan utama dan pengecualian",
  ]));

for (const [level, expected, cues] of [
  [
    2,
    [
      "The computer room is closed on Wednesday.",
      "The speaker sent a message and is still waiting for an answer.",
      "Write your name near the beginning of the page.",
      "Walking to the museum is quicker than walking to the stadium.",
      "You may use the dictionary during the class today.",
      "The speaker now gets to school on foot.",
      "In the hall.",
      "At four.",
      "Buy some paper.",
      "The sports field was flooded.",
      "On the classroom computer.",
      "Where to take used batteries.",
    ],
    [
      /every weekday except Wednesday/,
      /already sent.*haven.t received.*yet/,
      /name at the top/,
      /museum takes less time/,
      /borrow.*until the end/,
      /used to.*but now I walk/,
      /tables are wet.*eat in the hall/,
      /At four today.*meeting at three/,
      /have my pencils.*buy a pad/,
      /field is flooded.*game was cancelled/,
      /can.t open.*phone.*computer in the classroom/,
      /used batteries.*collection box/,
    ],
  ],
  [
    1,
    [
      "It is not a good choice for focused study.",
      "Read some books already owned.",
      "The professor has not decided yet.",
      "Receiving the final measurement.",
      "Review the presentation early tomorrow.",
      "The internship can be demanding despite its short hours.",
      "To explain how a class will compare two practice methods.",
      "Field-trip participants who register by Wednesday.",
      "Using the microscopes.",
      "The year the article was published.",
      "The result of the morning safety check.",
      "To collect feedback before the schedule is finalised.",
    ],
    [
      /hoping to concentrate.*last place/,
      /shelf.*books I haven.t opened.*start with those/,
      /more specific research question before making a decision/,
      /Not unless.*last measurement/,
      /already agreed.*debate.*first thing tomorrow/,
      /hours may be short.*anything but relaxed/,
      /same word list.*rehearse.*aloud.*read it quietly.*testing the practice method/,
      /field trip.*Monday.*only if.*by Wednesday/,
      /may still enter.*cannot use the instruments until/,
      /before two thousand and ten.*check the publication year/,
      /if conditions are safe.*morning safety check, not the night before/,
      /draft timetable.*suggest changes, not to confirm.*once room assignments have been approved/,
    ],
  ],
])
  test(`ITP Level${level} Listening semantic contrasts preserve supported meaning rather than nearby words`, () => {
    const cid = `itp-level-${level}`,
      qs = findCourse(cid)
        .lessons.filter((l) => l.unitId === `${cid}-v1-u3`)
        .flatMap((l) => l.questions);
    assert.equal(qs.length, 12);
    assert.deepEqual(
      qs.map((q) => q.accepted[0]),
      expected,
    );
    for (const [q, i] of qs.map((q, i) => [q, i])) {
      const content = q.audio.transcript
        .filter((t) => t.speaker !== "Narrator")
        .map((t) => t.text)
        .join(" ");
      assert.match(content, cues[i]);
      for (const wrong of q.options.filter((o) => o !== expected[i]))
        assert.equal(gradeAnswer(q, wrong), false);
      assert.equal(gradeAnswer(q, expected[i]), true);
    }
    if (level === 1) {
      assert.match(qs[0].explanation, /tidak dijelaskan/);
      assert.match(qs[3].explanation, /tidak menjamin/);
      assert.match(qs[6].explanation, /Hasil belum/);
    }
  });
