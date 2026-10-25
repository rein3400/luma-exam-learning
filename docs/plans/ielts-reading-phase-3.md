# IELTS Reading expansion — Phase 3 plan

> Execute the authorized standing goal as a bounded local content release, using RED→GREEN publication tests and the actual grader/API/browser. No new service, paid dependency, public deployment, bank import or unrelated project write. Prior delegated reviews failed; perform and label internal review rather than inventing independent approval.

**Goal:** add a distinct four-lesson Reading unit to each confirmed IELTS branch while reusing the tested learning engine and preserving every published item.

**Architecture:** append to `ielts-academic.json` and `ielts-general-training.json` using existing choice, constrained-text and in-document evidence activities. No new scoring scale, mastery claim, audio, recording or open-response grader. Keep existing IDs/revision namespaces and course-specific progression.

**Stack:** existing Node/React/SQLite/Playwright; no added dependencies.

## Acceptance

- IR1: Academic adds four lessons/six challenges each: observational evidence and causal limits; paragraph purpose/headings; writer position; independent historical-evidence transfer. Writer-view questions use Yes/No/Not Given, not factual True/False labels interchangeably.
- IR2: General Training adds four different lessons/six challenges each: loan conditions; partial schedule updates; request/receipt/approval distinctions; conditional replacement/refund decisions. Do not duplicate Academic content under a different name.
- IR3: all pre-release stimuli/units/lessons in all six published packs retain identical values and IDs. Only appended content and targeted coverage notes change. Original A1 and planned-only profiles remain intact.
- IR4: new source sentences reconstruct their bodies; every evidence option/key resolves to its referenced context. Closed short answers explicitly request source wording/format, and admitted variants fit the instruction and word limit. No unstated one-to-one quantities, fees, interval boundaries or inferred guarantees.
- IR5: internal semantic review accounts for every new question and actual source. Check direct support, contradiction versus unknown, quantified claims, conditional exceptions, alternatives and explanations. A passing key/schema test is not independent pedagogy approval.
- IR6: all new lessons complete through real APIs; earlier progress unlocks the appended unit without reset. The two IELTS branches do not unlock each other and remain separately selectable and resumable.
- IR7: real desktop and320px touch browser flows traverse both entire new units, use evidence and short answers, resume after reload and verify completed/unlocked server state. Long source/feedback remains readable. Existing browser/native scenarios still run without relaxed auth/rate limits.
- IR8: publish only source/build that passes complete current-source gates and a clean ZIP install. Back up and refresh only the owned local service, verify loaded catalog and served bytes, retain previous archives and no synthetic accounts in the live database.

## Execution order

1. Freeze v1.2 source/archive/build identities and baseline gates under `qa/v4/predecessor/`. Copy published packs into a regression fixture before appending content.
2. Write an Academic unit-presence/progression test first; capture its intended absent-unit RED. Author one coherent unit, then exercise all keys/negative choices and source references through the existing validator/grader. Preserve older objects.
3. Add the General Training unit tracer and capture missing-unit RED. Author its different everyday/workplace scenarios; test actual publication and keys before broadening the complete-suite expected counts.
4. Reconcile expected profile-specific counts in `tests/starter-content.test.js`, `content-cli.test.js`, `content-dedupe.test.js` and the API completion test. The final target is24 preview lessons/144 challenges; these are measured content counts, not proficiency or course completeness.
5. Add meaningful source-bound semantic controls for group-versus-everyone, writer stance versus missing opinion data, conditional renewal, unchanged rules after an update, partial approval and both branches of the opt-in/refund policy. Preserve every failing fixture; review every new question against actual passages before final publication.
6. Add `tests/e2e/ielts-units.spec.js` on an isolated normal-guard fixture server. Set up only existing prerequisites through real APIs, complete every new lesson via visible controls, verify reload/branch separation and inspect final screenshots. Do not claim a new engine bug fixed when existing behavior simply passes added content coverage.
7. Run all native, content, build and browser gates; parse unique names, skips and actual counts. Internally review and bind the new content to its source hash. Correct genuine ambiguity before final gates, not by loosening expected answers.
8. Update authored docs/version, clean-install a new source archive without private data or raw web captures, verify equal builds, then back up and replace only the owned local instance. Record exact listener ownership, loaded catalog, actual rendered UI/styles and database preservation. Deliver the playable expansion; keep full curriculum/media goals open.

## Files

Content: `content/exams/packs/ielts-academic.json`, `ielts-general-training.json`.
Tests: new `tests/ielts-units.test.js`, frozen `tests/fixtures/published-exams-v1.2/`, new browser spec; retained content/API/legacy suites.
Docs: this plan, a curriculum unit description and release verification record.
QA: isolated `qa/v4-dist`, unique reports/source captures in `qa/v4/`. Existing `dist` remains untouched until final acceptance.
