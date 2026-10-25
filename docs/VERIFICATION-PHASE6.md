# Verification — Phase 6 / Luma1.6.0

## Boundary

Verified workspace candidate for `docs/plans/spaced-review-phase-6.md`. Source packaging and live activation have separate subsequent receipts: `qa/v7/delivery-manifest.json`, `live-check.json`, `migration-live-readback.json` and `final-handoff.json`. Those operational records and databases are not part of the source archive. This document alone is not a deployment claim.

## Actual gates

- **94 unique native unit/integration cases** and **22 unique browser scenarios** passed. Every identity is reconciled against the frozen acceptance list; no failures, cancellations, skips, TODOs, browser retries or flaky results.
- All previous **84 native and19 browser identities** remain.
- Content validation, isolated production build and dependency audit passed; audit reported zero vulnerabilities.
- Every published content byte is unchanged from1.5: **36 exam lessons/216 challenges**, six text previews across nine profiles; three profiles remain planned. Legacy A1 remains72 questions separately. Reviewing an item does not count as new material.
- Exactly four runtime/UI files changed: `server/learning.js`, new `server/review.js`, `src/pages/Practice.jsx`, and new `src/reviews.css`. Auth, grading, production entrypoint and dependencies are unchanged.
- Actual old/current in-memory app schema comparison preserves every previous SQL definition. The only added objects are table `lesson_reviews` and index `lesson_reviews_user_course`.
- Complete gate source hashes match before/after execution. The running predecessor bundle remained untouched throughout candidate QA.

Authoritative binding: `qa/v7/gate-final.json`; command/exit: `native-command-final.json`; evidence: `unit-final.tap`, `browser-final.json`, `content-final.json`, `audit-final.json`; review: `runtime-review.json` and `runtime-review.diff`.

## Functional evidence

1. Native policy tests exercise first clean completion, leap/year calendar boundaries,3/7/14-day progression and cap, early/same-day repeats, mistake reset/recovery, immutable inputs and malformed numeric/date/state controls.
2. A real completed lesson creates one owned review row. An incomplete session creates none. GETs switch due status exactly at the WIB midnight boundary without changing persisted schedule state.
3. Exact final-answer replay returns its original receipt, even after the study day changes, without rescheduling. A changed-payload replay remains409.
4. Practice before learn completion heals under existing rules but creates neither progress nor a schedule. A completed attempt updates its captured course even if the learner has selected another course; other accounts/courses do not receive its metadata.
5. Deliberate SQLite INSERT and UPDATE failure triggers exercise both first learning completion and subsequent practice completion. Final-answer state, progress, XP/hearts, daily activity and receipts remain unchanged on failure; removing the trigger allows the same request to commit once. These are isolated fault controls, not unexplained production errors.
6. An actual archived1.5 runtime/content graph creates two completed lessons and a partially answered word attempt through real APIs. Current code adds only its review table, preserves all predecessor rows, labels historical lessons untracked, resumes the captured word attempt and records genuine new outcomes. Another reopen preserves the schedules and cookie-based access.
7. Desktop UI traverses wrong learn → recommendation → failed start/retry → clean practice → early practice → next-day due → longer interval. Native Enter activates the recommendation; rewards and unlocks remain unchanged.
8.320px touch UI exercises empty, upcoming and due states, real review completion, reload and course/account isolation. Visible source/date/control bounds and actual hit-testing check that sticky navigation does not cover the action after ordinary scrolling.
9. A separate browser baseline case uses the frozen old producer's real APIs against the isolated fixture database to create an untracked completion. The current UI labels it **belum dijadwalkan**, then starts a real practice session. It is not a fabricated progress row or an invented historical failure.

The browser fixture clock is injected through the existing `createApp({now})` factory in a test-only launcher restricted to port4327 and `tests/.tmp/`. The production entrypoint has no clock endpoint/override. All seven fixtures use normal auth/rate limits; successful responses are not fabricated. Screenshots use synthetic learners in isolated databases, not the local account database.

## Review and limits

All four production/UI diffs were inspected internally. Added-line security checks found no literal secrets, dynamic eval or HTML injection. Ownership and SQL bindings are explicit; scheduling sits inside the existing completion transaction after progress eligibility and behind receipt replay. Independent code/pedagogical approval is not claimed; the previously unavailable reviewer provider was not retried or reconfigured.

Mobile screenshot centering improved evidence of the already working scrollable action; it is not reported as a CSS defect repair. Final-source screenshots were inspected after the full run.

The schedule is a disclosed **lesson-level heuristic**, not validated mastery, a per-question diagnosis or an official exam score. Only completed sessions update it; abandoned/partial attempts do not. Historical unknowns are not backfilled. There are no reminders or new background services.

## Distribution and activation

The source archive must reopen with valid CRC/hash/member checks, install without copied dependencies/build/data, run the complete check again with exact case reconciliation, and produce identical build bytes. It excludes environment files, databases, cookies, QA captures and editor temporary files.

Activation requires online/stopped SQLite backups and verified owned-process replacement. The readback explicitly permits only the declared review table/index, compares all predecessor schema/columns/rows and verifies no invented review rows. A read-only live browser checks actual styles/fonts/served hashes without creating an account. Nonempty upgrade proof remains separate from any empty local database.

Refresh an already-open tab after activation. Loopback is laptop-only, not public deployment. Full deep curriculum, usable listening/recording/speaking and rubric-based writing feedback remain unfinished.
