import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeAnswer,
  gradeAnswer,
  publicQuestion,
} from "../server/grading.js";

test("normalizes case, unicode apostrophes, punctuation and spacing without reordering", () => {
  assert.equal(normalizeAnswer("  I DRINK   water! "), "i drink water");
  assert.equal(normalizeAnswer("I’m happy."), "i'm happy");
});
test("typed translations accept only explicitly authored variants", () => {
  const q = { kind: "text", accepted: ["I am happy", "I'm happy"] };
  assert.equal(gradeAnswer(q, "I'm happy!"), true);
  assert.equal(gradeAnswer(q, "I happy"), false);
  assert.equal(gradeAnswer(q, { text: "I am happy" }), false);
});
test("arrangement checks order and exact token multiplicity", () => {
  const q = {
    kind: "arrange",
    tokens: ["I", "like", "the", "red", "apple"],
    accepted: ["I like the red apple"],
  };
  assert.equal(gradeAnswer(q, ["I", "like", "the", "red", "apple"]), true);
  assert.equal(gradeAnswer(q, ["I", "like", "red", "the", "apple"]), false);
  assert.equal(gradeAnswer(q, "I like the red apple"), false);
  assert.equal(
    gradeAnswer(q, ["I", "like", "the", "red", "apple", "apple"]),
    false,
  );
});
test("choice checks authored option and public projection does not leak answers", () => {
  const q = {
    id: "x",
    kind: "choice",
    prompt: "Pilih",
    source: "apple",
    options: ["apel", "air"],
    accepted: ["apel"],
    explanation: "apple = apel",
  };
  assert.equal(gradeAnswer(q, "apel"), true);
  assert.equal(gradeAnswer(q, "air"), false);
  const p = publicQuestion(q);
  assert.equal(p.accepted, undefined);
  assert.equal(p.explanation, undefined);
  assert.deepEqual(p.options, ["apel", "air"]);
});
