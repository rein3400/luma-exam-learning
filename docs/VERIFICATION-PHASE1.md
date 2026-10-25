# Luma 1.1.0 — course-aware starter preview

## Executed workspace gates

Measured on 2026-10-24 with native Node v26.12.1 / Windows and Microsoft Edge headless. These are executed application tests, not a claim of a complete exam curriculum or independent approval.

- 44 distinct native unit/integration tests passed; no failures, cancellations, skips or todo tests.
- 10 distinct browser scenarios passed: six legacy regressions plus four exam scenarios. No retries, flaky results, skips or unexpected results.
- Vite candidate production build passed without replacing the live v1 bundle during testing.
- Dependency audit reported zero known vulnerabilities at the time of the query.
- The real content-check CLI reports nine exam profiles: six playable previews and three planned-only profiles. Preview content is 12 lessons / 72 original challenges. The retained A1 archive has another 72 challenges and is not counted as exam material.

The preserved workspace receipts are `qa/v2/gate-summary.json`, `unit-release.tap`, `browser-release.json`, `content-release.json`, `build-release.log`, and `audit-release.json`. The gate summary binds current runtime/content/test source hashes and enumerates unique test identities. Earlier RED/harness failures remain in `qa/v2`; they were not relabeled as passes.

## Acceptance coverage

- EC1–2: exact confirmed profiles, real lesson counts, separately labeled A1, refusal of planned and invalid course selection; no fabricated listening/speaking/writing activity.
- EC3–4: course preference is account-private and survives login/reload. Actual API learning completion unlocks the correct course only. Switching preserves attempts and progress.
- EC5: file-backed v1-schema fixture is migrated, reopened and migrated again. The same cookie, completed progress, receipt and active legacy attempt remain usable.
- EC6: new attempt content snapshots are private. A controlled later catalog mutation does not change the captured attempt or its grading. Public projections exclude keys and answer-only rationale.
- EC7–8: real grader positive/negative controls, explicit case/space/word policies, schema/reference/dedup checks and successful API completion of every starter lesson. Reading stimuli are not placeholder audio.
- EC9: real selection/form/retry/completion flows, two-document TOEIC reading, contextual iBT arrangements/short answers, distinct IELTS Academic/General Training and mobile 320px completion. Legacy auth, keyboard/touch, profile, zero-heart practice and failed/lost-response regressions remain covered. DOM text-range and width checks supplement inspected screenshots.
- EC10 / distribution: candidate build is isolated from v1. Final package verification and local cutover have separate receipts (`qa/v2/delivery-manifest.json`, `backup-*.json`, `live-check.json`). Do not infer their success from this workspace-only document; the final delivery report records their executed outcomes.

## Distribution and operations

The source ZIP contains application/content source, tests, pinned dependency metadata, license notice and authored design/scope documents. It excludes databases, sessions, credentials, `.env`, dependencies, build caches, raw official-page captures and local QA artifacts. Official source links and the original-authored versus exam-fact distinction remain in the curriculum documents. Raw research provenance and historical QA remain in the development workspace rather than being redistributed as course material.

A release candidate must be extracted into a fresh directory with no `node_modules`, `dist`, data or test database, then pass `npm ci` and the same `npm run check` command. The packaging receipt records exact source/ZIP hashes, command exits, test identities and post-run source equality. A package receipt is not evidence of a public deployment.

The local service uses loopback only. Live smoke is deliberately read-only: real registration-page rendering, fonts/styles and served bundle bytes are checked without manufacturing a learner account in the local database. Complete authenticated learning flows are exercised on isolated real application servers/databases, not on existing learner accounts. Migration readback checks all pre-existing table columns against the backup and verifies SQLite integrity.

## Remaining limits

This is not completion of the standing product goal. Deep curricula, real listening media, speaking recordings/feedback, rubric-based extended writing assessment and official-style full simulations remain separate work. There is no official-score/band prediction. Starter items are original, internally checked and not independently pedagogically approved.

No Git repository/remote, commit, hosted CI or public deployment was created. Independent code-review approval is not claimed. Physical mobile hardware, Safari/Firefox, multi-instance load, email ownership verification, password recovery and production backup/restore drills are not covered. `docs/VERIFICATION.md` remains the historical v1 record.
