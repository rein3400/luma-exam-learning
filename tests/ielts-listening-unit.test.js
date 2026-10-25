import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { findCourse } from "../server/catalog.js";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
import { defaultAudioStore } from "../server/audio.js";
const expectations = {
  "ielts-academic": [
    "gallery",
    "apron",
    "microphone",
    "cardboard",
    "transport",
    "partner",
    "Wednesday",
    "interviews",
    "abstract",
    "temperature",
    "outline",
    "poster",
  ],
  "ielts-general-training": [
    "reception",
    "detergent",
    "zipper",
    "Sunday",
    "caretaker",
    "vegetarian",
    "east",
    "receipt",
    "roof",
    "garage",
    "shelter",
    "briefing",
  ],
};
for (const [cid, keys] of Object.entries(expectations))
  test(
    cid +
      " publishes two distinct one-word Listening lessons with actual media and preserved Reading",
    () => {
      const c = findCourse(cid),
        uid = cid + "-v1-u3";
      assert.ok(
        c.units.find((u) => u.id === uid),
        "Missing IELTS typed Listening unit: " + cid,
      );
      const ls = c.lessons.filter((l) => l.unitId === uid);
      assert.equal(ls.length, 2);
      assert.ok(ls.every((l) => l.questions.length === 6));
      const qs = ls.flatMap((l) => l.questions);
      assert.deepEqual(
        qs.map((q) => q.accepted[0]),
        keys,
      );
      assert.equal(new Set(qs.map((q) => q.audio.sha256)).size, 12);
      for (const q of qs) {
        assert.equal(q.kind, "text");
        assert.deepEqual(q.answerPolicy, {
          normalization: "case-space",
          maxWords: 1,
        });
        const data = readFileSync(defaultAudioStore.fileFor(q.audio));
        assert.equal(
          createHash("sha256").update(data).digest("hex"),
          q.audio.sha256,
        );
        assert.equal(
          gradeAnswer(q, " " + q.accepted[0].toUpperCase() + " "),
          true,
        );
        for (const a of [
          q.accepted[0] + ".",
          "the " + q.accepted[0],
          "unspokenwrong",
        ])
          assert.equal(gradeAnswer(q, a), false);
        const p = JSON.stringify(publicQuestion(q));
        assert.ok(!p.includes('"accepted"'));
        assert.ok(!p.includes(q.audio.sha256));
        for (const t of q.audio.transcript) assert.ok(!p.includes(t.text));
      }
      const old = JSON.parse(
          readFileSync(
            new URL(
              "./fixtures/runtime-v1.8/content/exams/packs/" + cid + ".json",
              import.meta.url,
            ),
          ),
        ),
        now = JSON.parse(
          readFileSync(
            new URL("../content/exams/packs/" + cid + ".json", import.meta.url),
          ),
        );
      assert.equal(now.revision, old.revision);
      for (const k of ["units", "lessons", "stimuli"])
        assert.deepEqual(now[k].slice(0, old[k].length), old[k]);
    },
  );
test("Academic typed listening guards requested details corrections and unchanged variables", () => {
  const c = findCourse("ielts-academic"),
    ls = c.lessons.filter((l) => l.unitId === c.id + "-v1-u3"),
    qs = ls.flatMap((l) => l.questions),
    speech = (i) => qs[i].audio.transcript.map((t) => t.text).join(" "),
    wrong = [
      ["staircase", "entrance"],
      ["clay", "tools"],
      ["headphones", "desk"],
      ["wood", "scissors"],
      ["sports", "campus"],
      ["group", "person"],
      ["Thursday", "feedback"],
      ["questionnaires", "pilot"],
      ["paper", "methods"],
      ["light", "plants"],
      ["slides", "images"],
      ["essay", "sources"],
    ];
  for (const [q, i] of qs.map((q, i) => [q, i]))
    for (const w of wrong[i]) assert.equal(gradeAnswer(q, w), false);
  assert.match(qs[5].source, /exactly as spoken.*interview one/);
  assert.match(speech(5), /interview one partner/);
  assert.match(speech(6), /actually due on Wednesday/);
  assert.match(speech(6), /Thursday slot is for discussing feedback/);
  assert.match(speech(7), /interviews instead/);
  assert.match(speech(8), /only need to read the abstract/);
  assert.match(speech(9), /keep the temperature the same/);
  assert.match(speech(9), /light level is the factor we will change/);
  assert.match(speech(10), /First, send me an outline/);
  assert.match(speech(11), /This term, however.*poster/);
  assert.match(
    c.units[2].guide,
    /Listening IELTS Academic dan General Training sama/,
  );
});
test("General typed listening guards person roles conditional locations and prerequisites", () => {
  const c = findCourse("ielts-general-training"),
    qs = c.lessons
      .filter((l) => l.unitId === c.id + "-v1-u3")
      .flatMap((l) => l.questions),
    speech = (i) => qs[i].audio.transcript.map((t) => t.text).join(" "),
    wrong = [
      ["hall", "leader"],
      ["machines", "clothes"],
      ["buttons", "sleeves"],
      ["Saturday", "weekend"],
      ["office", "lift", "person"],
      ["vegan", "fish"],
      ["west", "south"],
      ["card", "equipment"],
      ["windows", "building"],
      ["porch", "workshop"],
      ["fountain", "gate"],
      ["membership", "helmet"],
    ];
  for (const [q, i] of qs.map((q, i) => [q, i]))
    for (const w of wrong[i]) assert.equal(gradeAnswer(q, w), false);
  assert.match(qs[4].source, /Role of the person/);
  assert.match(speech(3), /beginners' class is on Sunday/);
  assert.match(speech(5), /vegetarian option/);
  assert.match(speech(6), /visitors should use the east entrance/);
  assert.match(speech(7), /cannot replace the receipt/);
  assert.match(speech(8), /roof must be repaired first/);
  assert.match(speech(9), /do not leave the parcel on the porch/);
  assert.match(qs[10].source, /Rainy-weather/);
  assert.match(speech(10), /if it rains, wait inside the shelter/);
  assert.match(
    speech(11),
    /before you borrow an electric bicycle, you must attend a briefing/,
  );
  assert.match(
    c.units[2].guide,
    /Listening IELTS Academic dan General Training sama/,
  );
});
