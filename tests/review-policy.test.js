import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const file = new URL("../server/review.js", import.meta.url);
test("review policy rejects coerced numbers invalid calendar values and malformed previous state", async () => {
  const { nextReview } = await import(file);
  for (const mistakes of [true, false, "0", -1, 0.5, NaN, Infinity])
    assert.throws(
      () => nextReview(null, { day: "2026-10-25", mistakes }),
      TypeError,
    );
  for (const day of [
    "2026-02-30",
    "25-10-2026",
    "2026-1-01",
    "2026-10-25T00:00:00Z",
    null,
    10,
    "9999-12-31",
  ])
    assert.throws(() => nextReview(null, { day, mistakes: 0 }), TypeError);
  for (const p of [
    false,
    0,
    [],
    { stage: "1", dueDay: "2026-10-26", lastAdvancedDay: "2026-10-25" },
    { stage: 5, dueDay: "2026-10-26", lastAdvancedDay: "2026-10-25" },
    { stage: 1, dueDay: "bad", lastAdvancedDay: "2026-10-25" },
    { stage: 1, dueDay: "2026-10-26", lastAdvancedDay: null },
  ])
    assert.throws(
      () => nextReview(p, { day: "2026-10-25", mistakes: 0 }),
      TypeError,
    );
});
test("mistakes reset to today and clean recovery restarts at one day", async () => {
  const { nextReview } = await import(file);
  assert.deepEqual(nextReview(null, { day: "2026-10-25", mistakes: 2 }), {
    stage: 0,
    dueDay: "2026-10-25",
    lastAdvancedDay: null,
  });
  const p = { stage: 4, dueDay: "2026-11-19", lastAdvancedDay: "2026-11-05" },
    bad = nextReview(p, { day: "2026-11-06", mistakes: 1 });
  assert.deepEqual(bad, {
    stage: 0,
    dueDay: "2026-11-06",
    lastAdvancedDay: "2026-11-05",
  });
  const clean = nextReview(bad, { day: "2026-11-06", mistakes: 0 });
  assert.deepEqual(clean, {
    stage: 1,
    dueDay: "2026-11-07",
    lastAdvancedDay: "2026-11-06",
  });
  const again = nextReview(clean, { day: "2026-11-06", mistakes: 1 });
  assert.equal(again.stage, 0);
  assert.deepEqual(
    nextReview(again, { day: "2026-11-06", mistakes: 0 }),
    clean,
  );
});
test("early and same-day clean reviews preserve deadlines and stage", async () => {
  const { nextReview } = await import(file);
  const p = Object.freeze({
    stage: 2,
    dueDay: "2026-10-29",
    lastAdvancedDay: "2026-10-26",
  });
  assert.deepEqual(nextReview(p, { day: "2026-10-26", mistakes: 0 }), p);
  assert.deepEqual(nextReview(p, { day: "2026-10-28", mistakes: 0 }), p);
});
test("due clean reviews advance through three seven and capped fourteen days", async () => {
  const { nextReview } = await import(file);
  let p = { stage: 1, dueDay: "2026-10-26", lastAdvancedDay: "2026-10-25" };
  p = nextReview(p, { day: "2026-10-26", mistakes: 0 });
  assert.deepEqual(p, {
    stage: 2,
    dueDay: "2026-10-29",
    lastAdvancedDay: "2026-10-26",
  });
  p = nextReview(p, { day: "2026-10-29", mistakes: 0 });
  assert.deepEqual(p, {
    stage: 3,
    dueDay: "2026-11-05",
    lastAdvancedDay: "2026-10-29",
  });
  p = nextReview(p, { day: "2026-11-05", mistakes: 0 });
  assert.deepEqual(p, {
    stage: 4,
    dueDay: "2026-11-19",
    lastAdvancedDay: "2026-11-05",
  });
  assert.deepEqual(nextReview(p, { day: "2026-11-20", mistakes: 0 }), {
    stage: 4,
    dueDay: "2026-12-04",
    lastAdvancedDay: "2026-11-20",
  });
});
test("review first clean completion schedules the next calendar day without mutating input", async () => {
  assert.ok(existsSync(file), "Missing review scheduler");
  const { nextReview } = await import(file);
  const input = Object.freeze({ day: "2028-02-28", mistakes: 0 });
  assert.deepEqual(nextReview(null, input), {
    stage: 1,
    dueDay: "2028-02-29",
    lastAdvancedDay: "2028-02-28",
  });
  assert.deepEqual(nextReview(null, { day: "2026-12-31", mistakes: 0 }), {
    stage: 1,
    dueDay: "2027-01-01",
    lastAdvancedDay: "2026-12-31",
  });
});
