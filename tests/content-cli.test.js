import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
test("the content-check CLI reports measured preview coverage without claiming full courses", () => {
  const r = spawnSync(process.execPath, ["scripts/validate-content.mjs"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  const result = JSON.parse(r.stdout);
  assert.equal(result.examProfiles, 9);
  assert.equal(result.previewProfiles, 6);
  assert.equal(result.plannedProfiles, 3);
  assert.equal(result.previewLessons, 48);
  assert.equal(result.previewQuestions, 288);
  assert.equal(result.legacyQuestions, 72);
  assert.equal(result.audioQuestions, 72);
  assert.equal(
    result.typedAudioQuestions,
    24,
    "Missing measured typed-audio coverage",
  );
  assert.equal(result.distinctAudioClips, 72);
  assert.equal(result.fullCurriculumClaimed, false);
  assert.equal(result.independentPedagogicalApproval, false);
});
