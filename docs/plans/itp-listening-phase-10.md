# ITP Listening foundations — phase10 implementation plan

> **For Hermes:** Execute the authorized local learning slice test-first. Independent review is unavailable through the previously billing-blocked provider; do not retry it, change accounts, import sibling banks, buy services or deploy publicly. Preserve the old local service until clean acceptance.

**Goal:** add four original Listening lessons,24 real clips across the confirmed ITP Level1 and Level2 paths, then safely activate the verified local release.

**Architecture:** content-only expansion using the existing choice/audio engine. No duplicate player, grader, reward/review logic, database migration, dependency or new service. All `server/` and `src/` bytes must remain equal to1.9 unless an actual acceptance failure justifies an explicit amendment. Raw pack lessons are a root array keyed by unitId; normalized runtime units contain lessons. Do not confuse these shapes.

**Tech Stack:** existing React/Vite, Node/Express/SQLite, node:test/Supertest, Playwright/Edge and installed offline System.Speech. Candidate `qa/v11-dist`, evidence `qa/v11`, new dedicated browser port4331. Live `dist`/database stay outside QA.

## Frozen acceptance

1. IP1: Level2 lesson1 uses original spoken short-sentence meaning choices; lesson2 uses short conversations. Level1 begins with conversation implications and progresses to short-talk purpose, conditions, restricted scope and provisional information. These directions follow official primary content and linked sample instructions in the new source ledger; none of the official sample items/recordings are imported. Replay, visible questions and one item per microclip are explicit scaffolds, not complete official sections or calibrated difficulty/scores.
2. IP2: append `itp-level-2-v1-u3` and `itp-level-1-v1-u3`, two lessons each/six questions each. Four options, one correct choice and a context-specific Indonesian explanation for each original item. Target48 exam lessons/288 questions/72 distinct audio clips; old24 typed IELTS and nine word-recovery items remain, A1 separate. Preserve every published object/ID and old48 media bytes/metadata.
3. IP3: actual PCM files plus private script/voice provenance; independent waveform/hash checks and strict publisher checks. Unprompted local dictation is imperfect evidence, not human acoustic certification. Distinguish what is stated from plausible but unsupported causes, necessary conditions from sufficient ones, permission from completion and a draft from final approval.
4. IP4: copied actual1.9 runtime/JSON/media closure, pinned to archived source with48 shared digest files verified before copy. Complete genuine old lessons/reviews through APIs, retain an active Reading attempt, reopen with current catalog, preserve rows/schema/receipts, finish both new lessons in each ITP branch. No fabricated SQL progress. Existing typed audio protection remains in the retained suite.
5. IP5: complete all24 new questions in real desktop and320px touch UI, normal-rate natural endings, exact served media, no autoplay, keyboard/touch choice, wrong/repeat, reload, transcript end readability, course isolation and exact final-answer lost-ack replay. No injected success or guard relaxation.
6. IP6: retain126 native/30 browser identities; deliberately adjust measured catalog totals while keeping original ITP Reading scenarios bound to their original four lesson IDs. Source-bound full native, CLI, build, E2E, audit and syntax gates, then clean ZIP install/check and byte-identical build. Give natural-playback gates1800s rather than accelerate media.
7. IP7: verify owned1.9 native10280/handle proc_d14916893fd7 immediately before cutover; online and stopped SQLite backup/readback, old bundle preserved, activate1.10.0 locally, verify native owner, loaded catalog/media, rendered assets and exact prior rows/schema. No live test accounts. Full goal remains unfinished.

## Vertical steps

### 1. Freeze and baseline
- Preserve `qa/v11/predecessor/source-v1.9.0.zip`, source/build manifest and actual `tests/fixtures/runtime-v1.9`68-file closure (48 immutable WAVs shared by explicit digest allowlist). Already measured source equality and126 native baseline identities; retain receipts.
- Read official pages and attach literal evidence to `qa/v11/itp-sources.json` before the curriculum document. Raw third-party captures remain outside ZIP.

### 2. Level2 content RED→GREEN
- Create `tests/itp-listening-unit.test.js` using actual findCourse, gradeAnswer, publicQuestion and defaultAudioStore. First behavior: `assert.ok(findCourse('itp-level-2').units.find(u=>u.id==='itp-level-2-v1-u3'),'Missing ITP Level2 Listening unit')` before any published edits. Run `node.exe --test --test-reporter=tap tests/itp-listening-unit.test.js > qa/v11/level2-red.tap 2>&1`, require that intended failure.
- Author `qa/v11/questions-level2.json`/`audio-level2.json`; generate12 files to a new owned directory using the installed ordinary interactive System.Speech command. Run independent PCM/digest/clipping checks, then append only the12 raw assets and one unit/two lessons to `content/audio/manifest.json`, `content/audio/<sha>.wav`, and `content/exams/packs/itp-level-2.json`. Verify keys/distractors/privacy and old objects through the same test, saving GREEN.

### 3. Level1 content RED→GREEN
- Add the equivalent missing Level1 unit assertion before publication; preserve `level1-red.tap`.
- Author independent conversation and short-talk materials in `questions-level1.json`/`audio-level1.json`. Generate and check12 further actual clips. Publish only the Level1 pack and additive media; run GREEN plus every semantic key/distractor check. Keep producer trials if any, not inflated item counts.

### 4. Upgrade and UI
- Add `tests/helpers/v19-runtime.js` from the existing hash-verified closure-copy pattern (68 files/48 shared); `tests/itp-listening-upgrade.test.js` must run actual archived1.9, not current backend with old packs. Two independent branch fixtures complete old six lessons, preserve active Reading and review state, reopen and complete new lessons via real APIs; compare all pre-existing schema/rows at reopen and exact old receipts.
- Add `tests/e2e/itp-listening.spec.js` and project `itp-listening`/port4331. Four cases: each path's introductory lesson desktop and transfer lesson touch. Adapt real media controls/digests, exact genuine lost-ack forwarding, repeat/persistence and range/ancestor readability helpers, not simulated passes. Tests import actual runtime keys only for controlled fixture answers.
- First run full native suite and classify expected changed totals. Retarget original `tests/e2e/itp-units.spec.js` to exactu2 lesson IDs; preserve its old task/interaction assertions. Do not weaken test semantics to include audio in a Reading-only loop.

### 5. Release gates
- Write `docs/curriculum/ITP-LISTENING-UNITS.md`, update truthful coverage/README/package1.10.0 and separate `docs/VERIFICATION-PHASE10.md`. No historical PRD/verification rewrite or no-Git commit claim.
- Pin source and exact identities; run CLI/native/build/full browser/audit with isolated candidate paths. Assert old prefix objects/media and server/src byte equality, natural playback across all clips, actual generation/dictation bindings, no independent/human approval.
- Reuse verified `qa/v10` gate/package/cutover procedures with new paths and measured counts. Fresh ZIP extract without dependencies/build, npm ci + npm run check, payload/CRC/hash/build equality, then only the verified local cutover/readback in IP7. Release success requires readback, not only a process-start result.
