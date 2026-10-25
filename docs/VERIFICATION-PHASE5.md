# Verification — Phase 5 / Luma 1.5.0

## Acceptance boundary

This document records the verified workspace candidate. Packaging and live cutover are separate gates, recorded afterwards in `qa/v6/delivery-manifest.json`, `live-check.json`, `migration-live-readback.json` and `final-handoff.json`; those private operational receipts are intentionally outside the source ZIP. Do not infer deployment or independent approval from this document alone.

The phase contract is `docs/plans/ibt-word-recovery-phase-5.md`. Runtime changes are limited to word grading/public projection, publisher validation, the lesson renderer and a word-only stylesheet. Existing learning transactions, auth, SQLite schema and gamification code are unchanged. No dependency or external service was added.

## Measured candidate result

- **84 native unit/integration cases**, every named case reconciled with its TAP outcome; zero failures, cancellations, skips or TODOs.
- **19 unique browser scenarios**, one result per case; zero unexpected, skipped or flaky outcomes. All predecessor **71 native and17 browser identities** remain.
- Real content CLI: **9 exam profiles**, **6 playable text previews**, **3 planned profiles**, **36 lessons/216 original exam challenges**. Legacy A1 remains a separate72 questions.
- New unit: four lessons/24 unique questions, including9 word activities. Kinds and all24 internal review notes are bound to the actual pack hash. Published v1.4 objects/IDs remain unchanged.
- Candidate build and dependency audit passed; audit reports zero vulnerabilities. Current source was hashed before and after the complete command and did not change during execution.
- The previous live bundle was still byte-identical during isolated QA. The final gate enumerates exactly four changed runtime/UI files, not an unchanged-runtime claim.

Authoritative source-bound acceptance: `qa/v6/gate-final.json`; execution: `native-command-release.json`; reports: `unit-release.tap`, `browser-release.json`, `content-release.json`, `audit-release.json`; semantic receipt: `semantic-review-release.json`. Earlier functional passes and failed probes are retained under their original filenames.

## New interaction and data evidence

- Real grader RED showed tolerant legacy punctuation acceptance was unsuitable for `word`. Dedicated alphabetic prefix/length/membership grading passed malformed and admitted controls while retaining legacy behavior.
- Public cue projection was absent before implementation. The real public DTO now copies only prefix/length and leaves accepted words, explanations and private cue flags out. Publisher admission and negative controls cover marker count, source bound, metadata types/limits, key shape and incompatible fields.
- Browser RED reached a real word question but found no input. The implemented form shows full context, immutable prefix, labelled tail input, explicit letter count, invalid-length/nonletter refusal and full-word correction.
- Geometry probes found a focused outline overlapping the prefix and proportional-font sizing clipping `SURE` by five pixels. Spacing and monospaced token sizing corrected those measured problems. All shipped suffixes fit in the exercised desktop/320px UI, without removing the focus indicator.
- Both browser scenarios traverse every new question and finish all four lessons. Desktop tests native Tab focus and request failure before delivery; mobile tests touch and a lost acknowledgement after transparently forwarding the real POST. Retry sends the exact same full-word body/request ID; mobile replay returns the original real receipt. No successful API response is fabricated.
- Wrong-word penalty, exact replay, changed-payload conflict and cross-account refusal are exercised through actual APIs. Changing the in-memory catalog after attempt creation does not change captured cue/source/key/feedback; reopening SQLite retains the attempt and completion/reward state.
- A real archived v1.4 server creates meaningful iBT progress and an unfinished arrangement attempt. Current code reopens the same database/cookie, finishes the captured old lesson, unlocks new word work, persists completion and keeps another course locked. Earlier IELTS/ITP upgrade fixtures also use hash-checked archived backend bytes.
- The actual content CLI rejects an otherwise identical word item with a different legal prefix mask. This is coverage of existing contextual dedup, not a new dedup algorithm.

## Review and artifact hygiene

All24 new questions were read against their source contexts, options and answer instructions. Candidate corrections clarify adjective context, revision versus competing verbs, component prefix, dependency paraphrase, fixed sentence opening and consecutive copied words. Details are in `docs/curriculum/IBT-WORD-RECOVERY-UNIT.md`.

Review is internal to the implementing agent. No independent code/pedagogical approval, psychometric calibration or official-score validity is claimed. Prior delegated reviews failed provider billing; no new independent review was performed in this phase. This workspace is not a Git repository; no commit or hosted CI result is claimed.

The first strict source inventory caught two empty editor-tool temporary files left after an interrupted write. They were preserved under `qa/v6/tool-temporary-recovery/`, removed from the shipping source tree, and the entire functional gate was rerun under new release-suffixed receipt paths. The original functional run and rejected inventory result remain intact.

## Release procedure and limits

The source archive must pass CRC/payload hashes, fresh `npm ci`, the complete `npm run check`, exact native/browser case reconciliation, native JS syntax and candidate/clean build equality. It excludes accounts, SQLite, cookies, environment files, dependencies, generated bundles, QA captures and raw third-party research.

Local replacement requires online and stopped SQLite backups, proof of the owned predecessor's PID/listener exit, preservation of its bundle, and verification of the fresh listener, loaded catalog, rendered page/fonts/styles, served hashes and unchanged pre-existing rows. Read-only live smoke must not create an account. Meaningful upgrade evidence comes from the nonempty API fixtures, not a possibly empty local database.

Refresh an already-open browser tab after updating the local app; this is not a hot upgrade of an old client bundle. Loopback remains laptop-only. The full long curriculum, real audio/recording/speaking, rubric-based open writing feedback and public deployment remain unfinished. Single-gap exercises do not implement a full official multi-gap/adaptive task.
