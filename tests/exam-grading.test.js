import test from "node:test";
import assert from "node:assert/strict";
import { gradeAnswer, publicQuestion } from "../server/grading.js";
const question = () => ({
  id: "short-q",
  kind: "text",
  source: "Name the desk.",
  prompt: "Use no more than two words.",
  accepted: ["north desk"],
  explanation: "The notice names the North Desk.",
  answerPolicy: { normalization: "case-space", maxWords: 2 },
});
test("exam short answers keep case/space tolerance without inheriting translation punctuation stripping", () => {
  const q = question();
  assert.equal(gradeAnswer(q, " NORTH   DESK "), true);
  assert.equal(gradeAnswer(q, "north, desk"), false);
});
test("exam grader independently enforces the response word limit", () => {
  const q = question();
  q.accepted = ["the north desk"];
  assert.equal(gradeAnswer(q, "the north desk"), false);
});
test("public question copies only whitelisted stimulus and policy fields", () => {
  const q = question();
  q.stimuli = [
    {
      id: "notice",
      title: "Collection notice",
      body: "Use the North Desk.",
      answerKey: "private",
    },
  ];
  q.answerPolicy.secret = "private";
  const p = publicQuestion(q);
  assert.deepEqual(p.stimuli, [
    { id: "notice", title: "Collection notice", body: "Use the North Desk." },
  ]);
  assert.deepEqual(p.answerPolicy, {
    normalization: "case-space",
    maxWords: 2,
  });
  assert.equal(p.accepted, undefined);
  assert.equal(p.explanation, undefined);
  assert.ok(!JSON.stringify(p).includes("private"));
  p.stimuli[0].body = "changed";
  p.answerPolicy.maxWords = 1;
  assert.equal(q.stimuli[0].body, "Use the North Desk.");
  assert.equal(q.answerPolicy.maxWords, 2);
});
