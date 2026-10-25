# Paired ITP language units — Phase 4 implementation plan

> Execute the already-authorized standing goal directly, task by task with TDD. Previous optional delegated audits failed at provider billing; do not fabricate approval, repeatedly retry the same blocked provider, or change provider/account settings. No new services, paid dependencies, public deployment, external bank imports or unrelated project writes.

**Goal:** add a distinct four-lesson language-learning unit to ITP Level2 and ITP Level1, preserving all published content and actual learner progress.

**Architecture:** append original versioned JSON using the existing choice, text, arrange and evidence engine. Standalone grammar items contain full context in their source; final lessons transfer to original passages. Keep the backend/UI unchanged unless an exercised acceptance defect requires a separately retained RED and scoped repair.

**Tech Stack:** existing Node/React/SQLite/Playwright. Candidate build `qa/v5-dist`, private fixtures under `tests/.tmp`, reports under `qa/v5`.

## Acceptance

- IP1: Level2 adds four lessons/six questions each: present habits and do-support; completed past and did-support; future plans/modal base forms; transfer to a short garden narrative. Do not claim calibrated difficulty or official score gains.
- IP2: Level1 adds four different lessons/six questions each: relative versus main clauses; clause/phrase connectors; embedded versus direct question order; transfer to an archive passage. This is learning support, not a replica of underlined Written Expression or a full ITP section.
- IP3: published objects and IDs from all six v1.3 packs remain unchanged. Only appended items and the two relevant coverage notes change. Listening, Speaking and full curricula remain explicitly incomplete.
- IP4: every key/distractor uses the real grader. Token-bank items preserve token multiplicity and constrain common valid alternative word orders in their prompts or admit them. Error-detection instructions identify the intended repair without requiring unseen underlining. Grammar blanks do not offer a second ordinary grammatical answer.
- IP5: review all48 new items against actual wording/context. Six-sentence passages support the single-sentence evidence keys; text instructions state what to copy or supply. Vary authored answer positions; no templated bank relabeling or official-format claims for bridge activities.
- IP6: real APIs finish all lessons; a nonempty old-pack fixture carries progress, cookie and active snapshot into the expanded catalog and reopens without cross-course unlocking.
- IP7: real desktop/mobile flows complete all24 appended question IDs in each branch using visible controls, including arrangement with the actual token bank. Test retry/reload, wrong-answer requeue, word limits, readable prompts/passages/feedback and independent selection/progress. Preserve all earlier cases and normal auth/rate limits.
- IP8: final current-source gates plus clean ZIP installation/suite/build equality precede a backed-up replacement of only the owned local service. Verify listener ownership, loaded catalog and real rendered/served assets/data, not just HTTP200. Full product goal stays open.

## Task 1 — freeze and baseline

Create `qa/v5/predecessor/manifest.json` and ZIP copy after comparing every v1.3 delivery source hash. Copy published packs to `tests/fixtures/published-exams-v1.3/`. Run native tests to `qa/v5/baseline-unit.tap`; leave live `dist`/database untouched. Do not create a Git remote or pretend there is hosted CI.

## Task 2 — Level2 vertical tracer

Create `tests/itp-units.test.js` importing `examCourses`, `gradeAnswer` and `publicQuestion`. Start with an assertion that `itp-level-2-v1-u2` exists and contains four six-question lessons; validate keys and negative options using the actual grader and token arrays. Example core assertion: `assert.ok(course.units.find(u=>u.id==='itp-level-2-v1-u2'),'Missing ITP Level2 unit')`.

Run `node.exe --test tests/itp-units.test.js` and retain the intended missing-unit failure. Append the Level2 unit; run the same test and real content CLI. Retain all first-unit objects, not just IDs. Update complete-suite count expectations only to the approved expanded contract, not to whatever happens to be generated.

## Task 3 — Level1 vertical tracer

Extend the test with a missing Level1 unit assertion and capture RED before authoring it. Add four lessons and their distinct context, then exercise positive/negative grading and public projection. Specific review targets: singular main-clause head despite a relative clause; although plus a finite clause versus despite plus a noun phrase; base verb after auxiliary; embedded statement order versus direct inversion.

Authoring helpers belong in `qa/v5/`, not the runtime. They must refuse to overwrite an already edited pack. Preserve the drafts and fix published candidates through explicit deltas with semantic regression tests when needed.

## Task 4 — publication and semantic review

Freeze all older values using the v1.3 fixtures. Reconcile measured course counts in `tests/starter-content.test.js`, `content-cli.test.js`, `content-dedupe.test.js`, `courses.test.js`; new target32 preview lessons/192 questions, legacy72 separate. Bind a per-question internal review ledger to the actual sources. Check commonly valid alternate arrangements and equivalent short answers, not just whether the first key passes.

## Task 5 — nonempty progress and real UI

Create `tests/itp-upgrade.test.js`, exercising actual unchanged backend bytes with frozen previous packs, real API-created progress and an active attempt, then the expanded catalog on the same SQLite file/cookie. If runtime code changes, use the actual predecessor source instead.

Create `tests/e2e/itp-units.spec.js` with an isolated normal-guard server on4325. Only already-published prerequisites may be setup through APIs; all appended challenges are operated in the browser. Use canonical accepted words only as a private test oracle; never inject fake successful server responses. Capture screenshots and assert exact visited-question ID sets. Keep existing projects intact.

## Task 6 — gates and bounded delivery

Run `node.exe --test --test-concurrency=1 --test-reporter=tap tests/*.test.js`, the real content CLI, isolated Vite build, complete Playwright suite and dependency audit. Parse actual unique identities, zero skips/retries/flakes, and preserve every prior case. Inspect screenshots; do not claim a production defect fixed if existing UI simply passes new content coverage.

Update README, curriculum notes, version and verification record. Verify ZIP allowlist/CRC/hashes, extract without dependencies/build/database, run `npm ci` and `npm run check`, compare build bytes and current source. Back up SQLite, stop only the proven owned predecessor, preserve its bundle, launch the new catalog and read back the listener/assets/data. Deliver source and the playable local expansion with internal-review and unfinished-product limitations.
