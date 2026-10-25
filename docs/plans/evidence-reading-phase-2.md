# Evidence reading + Operasi Pengiriman — Phase 2 plan

> For Hermes: execute bounded RED→GREEN tracers with real API/browser evidence. Continuing the standing goal authorizes this local learning slice; no new service, paid dependency, public deployment or unrelated repository write. Direct execution is allowed; do not imply independent review if none actually occurs.

**Goal:** add one coherent TOEIC Reading unit with four original lessons and an interaction that selects supporting sentences directly inside the source documents.

**Architecture:** keep the existing registry, server-authoritative grading, attempt snapshots and account-owned progression. Add optional authored sentence segments to stimuli and a single-selection `evidence` activity whose options/accepted key are exact segment IDs. Preserve all published lessons and IDs. Continue to label the course preview; this adds no Listening or official score prediction.

**Stack:** existing React/Express/SQLite/node:test/Playwright; no new dependencies.

## Acceptance

- ER1: one new unit, four ordered lessons, six challenges each. Content progression: distinguish current requirements, apply combined shipping constraints, compare offers against a request, transfer independently to a new exhibition shipment. Different documents/decisions—not a renamed meeting-room exercise.
- ER2: old lesson/unit/stimulus/question objects and IDs are unchanged; only the course coverage note and appended unit/content may change. Existing completion unlocks the first appended lesson; old attempts remain resumable.
- ER3: evidence segments are original verbatim ordered source text. Their joined text must match the published body. IDs are unique; every option and key resolves to the referenced documents, with exactly one accepted key and the full selectable segment set.
- ER4: grading uses exact allowed segment identity, not punctuation/case normalization, answer-array coercion or trusting a client-provided quote. Wrong evidence follows existing heart/requeue rules. Feedback shows the human-readable sentence, never just an internal ID.
- ER5: public questions carry only whitelisted segment ID/text. No keys, rationale/private flags, other lessons or snapshots leak before an answer. Public nested arrays/objects are copied.
- ER6: sentence controls work with touch and keyboard, show selection and disabled/pending states, and render source context without duplicated answer-option quotes. Submission failure/retry preserves the same receipt semantics; reload resumes the acknowledged step.
- ER7: every new question's accepted and incorrect answers are checked and all lessons complete through the real API. Review keys against actual passages and substantive distractor rationales. Internal review is not independent pedagogical approval.
- ER8: actual desktop/320px browser flows cover evidence selection, wrong feedback, retry/reload and completion/unlocks. Full legacy/exam regressions remain. Screenshots and text-range checks must show readable documents and non-clipped controls/feedback.
- ER9: retain the prior running service while testing an isolated build. Release only the tested source/build, verified clean package and backed-up owned service. No learner/account fixtures in the real local database.

## Tracer 1 — freeze baseline

Preserve the verified source archive and source/build hashes under `qa/v3/predecessor/`; assert equality with current files. Run native baseline tests, keep v2 reports untouched. Capture actual counts, not a fabricated expected transcript.

## Tracer 2 — exact evidence grading

Create `tests/evidence.test.js` against `server/grading.js`. With a valid `evidence` question, assert the exact allowed key succeeds but an uppercased key, surrounding whitespace, arrays, and a key absent from options fail. Observe the current normalizer accepting an alias (intended RED), then add the narrow exact-ID branch and rerun regressions.

## Tracer 3 — public projection

Add a question with segmented stimulus plus private sentinel properties. Require only copied `{id,text}` segments for evidence questions, no keys/flags, and mutation independence. Observe missing segments RED; implement the whitelist in `publicQuestion` while preserving normal text/legacy projection.

## Tracer 4 — registry references

Use a complete admitted synthetic pack in the evidence test module (do not import a test module and duplicate its test registration). Add a positive segmented-evidence control before implementation in `server/content-validation.js`. After admission works, add targeted invalid segment identity, body mismatch, unrelated document option, incomplete option coverage and unsupported field controls. Require the appropriate `CONTENT_PACK_INVALID` reason, not arbitrary import/setup failure.

## Tracer 5 — authored unit

First assert the new unit and four lesson IDs exist through the real catalog; retain absent-unit RED. Append original content to `content/exams/packs/toeic-lr.json`; do not mutate the existing two lessons or stimuli. Include meaningful clue choice, decisions combining sources, constrained answers and varied transfer contexts. Keep exact per-course expected counts in content/CLI/API tests; changing the approved content count does not waive old grading or privacy assertions. Resolve evidence IDs to actual sentence text for semantic fingerprinting.

## Tracer 6 — feedback/API compatibility

Exercise real `createApp`, normal registration and actual prereq completions in an isolated database. Require readable evidence feedback after a wrong answer, unchanged replay penalties, cross-account refusal, private snapshots, and successful unit progression. Observe raw-ID feedback RED before extracting/using the real answer-display resolver in `server/learning.js`. Complete every new lesson and verify persisted progress, XP and untouched unrelated courses. Verify preserved predecessor objects independently from the new registry.

## Tracer 7 — browser interaction

Create `tests/e2e/evidence.spec.js` and an isolated Playwright project/server, preserving normal auth/rate-limit settings. Set up prerequisites through real APIs only; perform the actual evidence interaction through visible sentence buttons. Require native selection before Periksa, wrong answer feedback with actual quote, explicit failed-submit retry, reload, keyboard/touch completion and the next unlocked lesson. Observe missing controls RED before modifying `src/pages/Session.jsx` and scoped CSS. Keep the learning question above its source where necessary so users know what evidence to find.

## Tracer 8 — release

Run all native/content/build/browser gates and reconcile unique cases, skips and retries. Inspect desktop/mobile screenshots and any feedback overlap before acceptance. Freeze current source, clean-install a source ZIP including packs and tests but excluding private data/raw research/QA, compare builds and preserve every predecessor artifact. Back up and replace only the task-owned local service after gates pass; check native listener owner, actual UI/styles/asset hashes and pre-existing data. Report the added unit and unfinished full curriculum/media goal without claiming official calibration.
