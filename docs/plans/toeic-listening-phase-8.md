# TOEIC workplace Listening — phase8 implementation plan

> **For Hermes:** Continue this already-authorized local slice stepwise with strict TDD/content gates. Use independent review only through an available permitted channel; do not repeat known unavailable/billing-blocked reviewers, switch providers or claim approval. This workspace is not the sibling PHP/Cloudflare TOEIC product; no bank import, asset move or access to that product is authorized.

**Goal:** add two original playable TOEIC LR Listening lessons, twelve new clips/questions, without changing the existing audio engine or published learning objects.

**Architecture:** append unit `toeic-lr-v1-u3` to the current pack and append digest-addressed original audio entries/files. Reuse existing choice grading, private manifest, captured metadata, authenticated playback, transcripts and review policy. Keep server/src bytes identical to1.7 unless a real acceptance failure proves a necessary correction; an engine change requires an explicit amendment and new runtime verification.

**Tech stack:** existing React/Vite, Express, Node SQLite, node:test/Supertest, Playwright Edge, offline installed Windows System.Speech. No new dependency, paid service/account, public deployment, schema migration, recording or fabricated audio success.

## Acceptance

- TL1: two lessons/six questions each; first moves from who/where/why to indirect refusal, unavailable information and a decision prerequisite. Second uses longer one-speaker workplace messages covering action, changed location, reason, current status, sequence and purpose. Original scripts/keys must not be cosmetic variants of iBT items.
- TL2: actual12 newly synthesized mono16-bit22050Hz PCM clips with original scripts/provenance; validate frames, bounded duration/size, non-silence, clipping and SHA through independent producer checks plus the existing publisher. Retain every prior audio object and file byte. Local unprompted dictation is partial evidence, not human acoustic approval; do not retry the unsupported video provider or invent hearing.
- TL3: current scope becomes40 lessons/240 exam questions and24 distinct active audio clips across iBT and TOEIC. Preserve all old units, lessons, questions, stimuli, IDs and prior media. A1 remains separate; planned Speaking/Writing profiles remain planned. Update only truthful TOEIC pack coverage and measured count contracts.
- TL4: all new keys/distractors are exercised through the real grader. Review causal/temporal conditions and indirect replies individually. Inspection is not repair completion; an expected delivery is not a guaranteed readiness time; provisional booking is not confirmation; listeners are not asked to infer an unstated time or person.
- TL5: actual frozen1.7 backend/content creates meaningful TOEIC progress/review history/active reading attempt; current expanded registry preserves schema/data before genuine resumption and completion of the new lessons. A separate actual old iBT audio attempt retains its captured bytes/metadata/transcript across the manifest expansion and reopen. Reuse immutable audio by verified digest in fixtures rather than duplicating every binary into each historical fixture.
- TL6: normal-guard isolated browser4329, real controls and genuine files. Desktop completes the six response questions;320px touch completes all six longer-message questions. Natural ended, advancing time, rate1 and exact served digests are observed—never seek to the end or inject media success events. Exercise wrong-answer repetition, transcript readability, reload, completion, course isolation and a real accepted-but-hidden acknowledgement retry for an audio answer.
- TL7: preserve all107 native/24 browser identities and prior bounded unit scopes. Existing shipping/evidence tests remain about their original four lessons. Update only deliberate count/availability assertions; dependency copies still exercise real private audio resolution. No guard relaxation or successful-response fabrication.
- TL8: full source-bound gates, unchanged runtime/schema/published objects and all measured media, then clean source ZIP install/check/build equality. Size runtime budgets for genuine playback; do not run a long gate inside a shorter tool transport or accelerate the media.
- TL9: verify own live1.7 process and predecessor bundle, SQLite online/quiescent backups, safe local refresh, loaded catalog/audio fingerprints, served assets and exact row/schema readback. No test accounts in live data. Full curriculum, full sections, all accent coverage, Speaking/recording and validated open-writing feedback remain unfinished.

## Steps and files

### 1. Freeze and baseline
- Preserve `qa/v9/predecessor/source-v1.7.0.zip`, source/build identities and current107-case native baseline; leave live `dist` untouched.
- Freeze source/JSON under `tests/fixtures/runtime-v1.7/` with every predecessor file hash. The manifest explicitly names shared WAV paths; `tests/helpers/v17-runtime.js` reads only digest-shaped current files after matching their old hashes, and copies the complete actual predecessor graph into the isolated runtime.
- Read official captured TOEIC source9 before mapping task-family names. Keep source evidence/citation ledgers separate from original authoring.

### 2. Missing-unit RED and original drafting
- Create `tests/toeic-listening-unit.test.js`; first assertion: `assert.ok(findCourse('toeic-lr').units.find(u=>u.id==='toeic-lr-v1-u3'),'Missing TOEIC Listening unit')`.
- Run `node --test tests/toeic-listening-unit.test.js` and preserve the intended missing-unit RED before publication.
- Write12 explicitly enumerated original scripts/questions in `qa/v9/`; native original-file synthesis to a new staging directory only. Reuse the permitted interactive producer, not a host-policy change.
- Append real checked media to `content/audio/manifest.json` plus twelve hash WAVs. Append two lessons to `content/exams/packs/toeic-lr.json`; update its coverage note, not other course contents. No src/server edit is planned.
- Run targeted unit/media/content validation. Add semantic invariants for indirect responses, provisional status and explicit source relationships; preserve internal uncertainty rather than tightening keys to fit a mistaken premise.

### 3. Real upgrade and existing contracts
- Create `tests/toeic-listening-upgrade.test.js`: produce old state with actual archived runtime; compare all old rows/SQL before current actions, finish old reading then both new lessons. Verify captured course/reviews/unlock/reopen.
- Add a separate original-iBT-audio snapshot case using that old producer and genuine media GET/grade/reopen. No raw inserts substitute for meaningful learner history.
- Exercise full native suite before count adjustments; distinguish approved count drift from actual behavior/harness defects. Update exact content totals, TOEIC course totals and the shipping test's historical no-audio coverage assertion. Keep all prior identities.

### 4. Real browser flows
- Create `tests/e2e/toeic-listening.spec.js`, add project4329 and isolated database to `playwright.config.js`.
- Reuse the proven controls, without copying unbounded lesson slices or hardcoded iBT durations. Freeze normal-rate playback/ID expectations for the new unit. Keep original iBT and shipping browser scenarios unchanged unless an actual current-count assumption needs a bounded retarget.
- Transparently forward one genuine answer, save its actual receipt in memory, hide that response, and retry identical payload/requestId via UI. Assert exactly one server advancement and identical transcript receipt.
- Read every new transcript after feedback; for long passages test the last line above the fixed footer after ordinary scrolling, with text-range bounds/hit testing. Inspect actual screenshots. If layout fails, preserve the RED and amend the runtime-change boundary before fixing.

### 5. Review and candidate gates
- Write `docs/curriculum/TOEIC-LISTENING-UNIT.md` with source9 task-family citation and explicit microlearning/scaffold differences: visible answer text, replay, one question per clip, synthetic US voices—not exact Part2/4 simulation or official scoring.
- Update README/version1.8.0 and a phase-specific verification document; do not rewrite old verification claims.
- Pin source and exact old/new native/browser identities. Full `node:test`, actual content CLI, Vite `--outDir qa/v9-dist`, all browser projects, dependency audit. Compare all server/src bytes and SQL with actual1.7, and original pack/media objects with the frozen predecessor.

### 6. Clean delivery and local activation
- Adapt the source-allowlist package helper under `qa/v9`, preserving failed attempts, authentic native exits and exact identity/build comparison. Source package includes real audio but not accounts, private DBs, QA caches or third-party research captures.
- Use the exact verified native Python through the working terminal-shell boundary, with sufficient background job budget; do not guess another executable when Node spawn fails.
- Only after clean-package acceptance: back up, verify/stop owned1.7 handle/native7076, stage the accepted bundle, launch1.8 locally, verify actual listener/loaded content/media/served bytes and all old DB data. Save final handoff and deliver source plus a clearly labelled QA preview.
