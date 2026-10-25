# Exam Courses Phase 1 — Implementation Plan

> For Hermes: execute task-by-task with TDD and real API/browser acceptance. Prior delegated workers failed billing; direct execution is permitted, but do not claim independent review. Use subagent-driven-development only if delegation becomes available and actually yields verifiable review.

**Goal:** turn the local Luma prototype into a course-aware exam-learning application with the confirmed variants, genuine playable text-based starter content, and preserved existing progress.

**Architecture:** retain single-origin React/Express/native SQLite. A validated server-only content registry separates course metadata, versioned lesson packs and public projections. Store selected course per user; scope dashboard/unlocks to course while keeping existing global XP/hearts/streak rules. Capture new attempt lesson content server-side so a later content edit cannot silently change an active attempt.

**Tech stack:** existing Node26/React/Vite/Express5/node:sqlite/node:test/Supertest/Playwright Edge. No new service, paid API, imported bank, public deployment or cross-project write.

## Scope and authority

Ren requested the four exam families and repeatedly authorized continuing. Confirmed variants are in `docs/curriculum/SCOPE-DECISIONS.md`. This is a bounded delivery slice within that goal, not a reduction of the final curriculum scope or a claim that a starter pack completes it.

Remove assumptions first:

- Remove the hardcoded single-course navigation/label from the default new-user experience.
- Do not count roadmap entries as available lessons or proficiency.
- Do not show fake media, speaking feedback, writing grades or official-score conversion.
- Preserve original A1 lessons/IDs as the legacy prototype; do not delete accounts or reset progress.

Pilot coverage for this slice: text/grammar/reading-based introductory units in ITP Level1, ITP Level2, current iBT, TOEIC LR, IELTS Academic and IELTS General Training. Other confirmed profiles remain visible with truthful planned status. Audio and long/open-response grading are separate later work, never silently replaced with text MCQ.

## Acceptance contract

- EC1: catalog includes exactly the confirmed nine exam profiles, plus separately labeled legacy A1 access; no missing IELTS General Training or ITP digital Speaking.
- EC2: profile counts are computed from validated actual content; planned profiles cannot be selected or started through API or UI.
- EC3: new accounts choose a course; selected course persists across reload/login and is private to the account.
- EC4: changing course preserves all progress. A lesson completion unlocks only its own next lesson, not another course's second lesson.
- EC5: existing account/session/progress/receipts survive an additive migration. Original lesson IDs and learning semantics remain supported.
- EC6: new attempts use a captured server-side lesson snapshot. Public questions/course metadata never expose answer keys, hints intended only after answering, or private snapshots.
- EC7: stimulus text/documents are legible and accessible on320–390px and desktop. Short-answer grading supports explicit per-item word/normalization policy; legacy translation behavior remains unchanged.
- EC8: all starter lesson keys are exercised through the real grader and complete successfully through real learning APIs. Counts/IDs/references/duplicates are checked; this is not independent pedagogical approval or exam calibration.
- EC9: browser evidence covers course selection, switching, reload, completion/unlock, planned-status explanation, failed selection retry, contextual reading and short-answer input, plus the existing regression suite.
- EC10: preserve v1 assets while testing a candidate bundle. Only after gates pass, back up local data and refresh the exact task-owned service; no unrelated process is stopped.

## Task 1 — catalog identity tracer

Create `tests/catalog.test.js`; create an importable empty `server/catalog.js` baseline. Initial assertion:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { examCourses } from "../server/catalog.js";
test("catalog preserves every confirmed exam profile", () => {
  assert.deepEqual(
    examCourses.map((c) => c.id).sort(),
    [
      "ibt-current-2026",
      "ielts-academic",
      "ielts-general-training",
      "itp-level-1",
      "itp-level-2",
      "itp-speaking-digital",
      "toeic-lr",
      "toeic-speaking",
      "toeic-writing",
    ].sort(),
  );
});
```

Run `node --test tests/catalog.test.js`: intended RED is empty catalog, not missing import/syntax. Add metadata in `content/exams/catalog.json`; all start as planned. Implement read-only metadata projection and legacy catalog wrapper, rerun GREEN.

## Task 2 — content validation tracer

Add `tests/content-registry.test.js` using actual `validateCoursePack` export from `server/content-validation.js`, initially an importable permissive stub. Use a minimal valid pack positive control, then changed keys, duplicate IDs, missing stimulus references, unsupported response policies and invalid accepted answers. Each denial must fail for the intended guard before implementation. Implement bounded, explicit schema/content validation and independent negative controls.

No question bank is imported from sibling repositories. Author original packs under `content/exams/`; store rationale/competency and honest `preview` state. Introduce content one course at a time, test its positive/negative answer cases, then run all catalog/content tests. Verify global ID uniqueness and computed totals in code rather than manual counting.

## Task 3 — response-policy tracer

Extend `tests/grading.test.js` before modifying `server/grading.js`: a constrained short answer rejects excessive words and punctuation changes when its declared policy requires case/space-only matching. Public projection includes only whitelisted text stimuli and response policy, never keys/rationale. Preserve all existing normalization/arrangement tests. Run RED → GREEN → full suite.

## Task 4 — course selection tracer

Add `tests/courses.test.js` against actual `createApp` with isolated SQLite. Register through the normal endpoint; GET `/api/courses` is authenticated, selecting a planned profile returns409 and leaves preference unchanged, selecting a preview profile returns the updated user and dashboard on subsequent GET. Invalid IDs/body and another account's state are tested.

Modify `server/db.js` additively (`active_course_id`), `server/auth.js` public user projection, and `server/learning.js` catalog/selection/dashboard handling. New users start unselected; migrated existing users retain the legacy course. Do not use selected-course preference as an authorization boundary: ownership checks still use authenticated user ID.

## Task 5 — isolated unlock and snapshot tracers

With actual content and APIs, prove course A completion does not unlock course B, selection does not erase active attempts, and all authored starter lessons are completable. Add a controlled in-memory catalog edit after starting a new attempt; answer must still use captured content. Preserve the original registry in `finally` and keep tests serial.

Capture a complete private lesson snapshot on new attempts; existing v1 attempts without snapshots use unchanged legacy content. Keep transaction/replay ordering and per-user guards intact.

## Task 6 — legacy migration tracer

Create a synthetic file-backed v1-shaped database with account/session/progress and an active attempt. Run the actual migration twice, verify the same cookie and legacy attempt still work, values and keys are preserved, then close/reopen. Test only owned fixture files; never initialize or mutate the real local database during RED/GREEN.

## Task 7 — course picker UI tracer

Write `tests/e2e/courses.spec.js` before implementing the picker. Require visible nine-profile catalog, a real select action and correct course-specific path. Preserve a missing-picker RED. Surface is **Explore**: family filter + course list + honest availability, using existing Luma typography/tokens; not a marketing hero.

Create `src/pages/Courses.jsx`; wire `src/App.jsx`, `src/components/Layout.jsx`, `src/pages/Learn.jsx`, `src/pages/Practice.jsx`. New users enter course selection; existing selected course resumes. Include loading/error/retry and planned roadmap details; every active CTA performs the stated action.

## Task 8 — contextual lesson UI tracer

Before editing `src/pages/Session.jsx`, assert real stimulus visibility and short-answer rule copy in browser tests. Render a readable stimulus region, preserve group/document order, avoid hiding content behind the sticky feedback/footer, and retain keyboard/touch support. Dynamic lesson counts replace hardcoded six-question copy.

## Task 9 — whole-slice gates and handoff

- Use separate owned candidate build output while v1 service is running. Add an explicit static-directory launch option in `server/index.js` and test harness configuration, not a security bypass.
- Run `node --test --test-concurrency=1 tests/*.test.js`, candidate build, and full legacy + exam browser suites. Keep realistic auth/API guards; use isolated per-suite servers if the combined fixture traffic exceeds one test server's normal budget, not a disabled limiter.
- Preserve original failed outputs and bind fresh receipts to tested source. Check unique tests, skips/flaky counts and final content counts programmatically.
- Inspect actual desktop/mobile screenshots and console failures; check rendered stylesheet and stimulus overflow.
- Preserve old source/build evidence and back up the task-owned local database before the final local service refresh. Verify the exact new running target via browser and state readback. No Git remote or public URL is created.
- Deliver concise status, preview and source artifact, explicitly listing what is still unavailable. Keep the full long-form curriculum/media goal open.
