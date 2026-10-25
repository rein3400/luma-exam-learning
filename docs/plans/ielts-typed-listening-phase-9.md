# IELTS typed Listening — phase9 implementation plan

> **For Hermes:** Continue this authorized local learning slice with test-first vertical steps. Independent reviewers already failed through the configured provider; do not retry that billing-blocked path, change providers or claim approval. No sibling banks, paid services, public deployment or real-user fixture writes.

**Goal:** publish four original IELTS Listening lessons with24 real clips and bounded typed answers, extending both confirmed branches without duplicating the same items.

**Architecture:** reuse `kind:'text'` with `answerPolicy:{normalization:'case-space',maxWords:1}` and the existing private/snapshot audio contract. Extend publisher admission from audio choices to explicitly constrained one-word audio text. Existing grading, authenticated media, receipt, review and player paths are generic and must first be exercised unchanged; do not replace them with new duplicated engines.

**Tech stack:** existing Node/Express/SQLite, React/Vite, node:test/Supertest, Playwright and installed offline System.Speech. No new dependency or schema. `qa/v10` candidate evidence and `qa/v10-dist`; leave live `dist` intact until clean acceptance.

## Scope and acceptance

1. IL1: IELTS Listening is shared between Academic and General Training (official sources1/2 in the new scoped ledger). Different examples in their learning paths are content variety, not different official Listening tests. Form/note completion and word-limit discipline are the task direction; replay, one question per clip and synthetic US voices remain learning scaffolds, not full official sections, accents or scoring.
2. IL2: append `ielts-academic-v1-u3` and `ielts-general-training-v1-u3`, two lessons/six questions each. Intro lessons extract clearly requested details into one-word fields; next lessons track corrections, rejected alternatives, current conditions and relevant details.24 genuinely distinct scripts, no copied old question with renamed nouns. Target44 exam lessons/264 questions/48 distinct clips; legacy A1 separate and planned productive profiles unchanged.
3. IL3: raw audio text questions require an explicit one-word case-space policy, alphabetic English answer keys, and a complete heard word in the resolved script. Reject missing/invalid policy, extra fields, keys absent from speech or merely contained in a longer/possessive/hyphenated token, alternate unsupported activity kinds and mixed document/audio sources. This is a bounded Luma publisher contract, not a claim to implement every IELTS number/hyphen/multiword rule. Keep existing non-audio text policies and tolerant legacy translations unchanged.
4. IL4: preserve private keys/scripts before grading, exact copied public policy/audio metadata, immutable attempt snapshots and owner-scoped GET/HEAD/Range. New typed grades must check media before wrong-answer penalties and final completion/reward/review. Failures leave all DB rows unchanged; exact prior receipts replay even if media later disappears. Corrupt copied fixtures only.
5. IL5: synthesize24 actual PCM files, validate independently plus existing publisher, retain raw scripts/provenance and waveform/digest evidence. Unprompted dictation must not use expected-script grammar; preserve uncertainty/trials and selected-digest bindings. No human acoustic certification claim.
6. IL6: freeze actual1.8 backend/JSON with all predecessor hashes; explicitly share old24 digest WAVs after hash verification, then copy complete old graphs into isolated upgrade fixtures. Produce meaningful old IELTS progress/reviews/active Reading through real APIs, reopen with current engine, compare schema/rows, resume and complete new lessons in both branches. Protect a pre-existing TOEIC audio receipt/media through the runtime change as well.
7. IL7: real desktop/320px browser completion of all24 new questions, with normal-rate natural audio endings, actual served digests, typing/word limits, spelling/punctuation rejection, replay, wrong repetition, transcript readability, reload, course isolation and genuine accepted-but-hidden receipt retry. No forced media success, simulated successful responses, synthetic app clock endpoint or guard relaxation. Keep source unchanged where these already work; preserve a real RED before any UI fix.
8. IL8: retain all111 native/26 browser identities, old objects and files. Bound original Reading/media tests to their actual units while deliberately updating measured totals. Full source-bound native, content, candidate build, browser, syntax and audit gates; allow1500s browser and1800s clean-check budgets because real playback adds elapsed time.
9. IL9: clean source ZIP with fresh install/full check/equal builds; verified old native10504/owned handle, online/quiescent SQLite backups, safe local activation and exact catalog/media/assets/DB readback. No public link or live test account. Full product goal remains open.

## Vertical steps and exact files

### 1. Freeze and establish baseline
- Copy verified archive to `qa/v10/predecessor/source-v1.8.0.zip`; preserve source/build metadata and `tests/fixtures/runtime-v1.8/` closure. Run `node.exe --test --test-concurrency=1 --test-reporter=tap tests/*.test.js > qa/v10/baseline.tap 2>&1`; require the existing111 identities.
- Sources were fetched read-only from official IELTS pages. Record verified quotes before writing the curriculum document; raw external captures remain outside shipping roots.

### 2. Admit one typed audio item, then guard the contract
- Create `tests/audio-text.test.js` with an actual cloned pack and existing valid audio: set `kind:'text'`, remove options/stimulus references, use `accepted:['blue']`, explicit one-word policy and the real blue-notebook recording. `assert.doesNotThrow(()=>validateCoursePack(pack,pack.courseId),'Missing bounded typed-audio admission')` must fail on1.8's audio-choice guard.
- Run that precise RED before minimally broadening `server/content-validation.js:128-137`. Then add malformed controls for policy and heard-key boundaries, preserve their intended failures and implement only those guards after normal key-list validation.
- Through `gradeAnswer` and `publicQuestion`, prove existing case/space normalization, strict punctuation/spelling/word bound, private script/key omission and copied public fields. These are coverage of existing grading/projection, not new algorithms or a new `short` kind.

### 3. Author and publish the complete units
- Create `qa/v10/audio-draft.json` and question drafts in enumerated batches. Use the existing verified interactive producer with a new output directory; no policy bypass or new voice service.
- Add missing-unit tests `tests/ielts-listening-unit.test.js`, first asserting each exact new unit ID before pack edits. Append24 verified media to `content/audio/manifest.json` and hash WAV files, then append distinct lessons to the two IELTS packs. Update only truthful coverage notes.
- Grade every key and meaningful wrong/overlimit/punctuation answer. Check target words against actual script context, discarded vs final values, word form and ordinary equivalent interpretations. Prefixes, names or voice changes alone must not inflate uniqueness.

### 4. Exercise real persistence and migration
- Create `tests/audio-text-api.test.js` using real createApp/Supertest and copied media stores. Test private DTO, ownership/membership, captured policy/audio across mutation/course-switch/reopen, typed wrong/correct/replay, normal and final media failure with exact row equality before retry. Existing helper setup must complete genuine lessons, not insert fabricated progress.
- Create `tests/helpers/v18-runtime.js` and `tests/ielts-listening-upgrade.test.js` from the complete frozen predecessor closure, not current code with old packs. Test both IELTS branches and the older TOEIC audio receipt separately.
- Run the full native suite before changing numeric assertions; classify deliberate counts separately from application or harness defects. Preserve all111 old identities.

### 5. Real typed-audio UI
- Create `tests/e2e/ielts-listening.spec.js`, project/isolated port4330 in `playwright.config.js`. Complete two lessons per branch with keyboard or320px touch, resetting real learner fixtures normally. Type answers, observe max-one-word feedback and listening gate, and play all files naturally.
- Reuse the actual transparent POST forwarding/response-abort pattern for final-answer lost acknowledgement. Assert server commitment and identical payload/receipt retry with no extra XP/review mutation.
- Inspect actual text range/footer geometry and screenshots. Preserve any UI RED and amend the precise source-change boundary before correcting `src/pages/Session.jsx` or scoped CSS; no speculative redesign.

### 6. Candidate, clean package and local release
- Write `docs/curriculum/IELTS-LISTENING-UNITS.md` with scoped source1/2 citations and internal-review limitations. Update README/package1.9.0 and separate verification doc.
- Pin final source and exact old/new case identities. Reuse `qa/v9` proven gate/package/cutover procedures with new paths, measured counts, native budgets, actual raw-vs-snapshot transcript comparisons and original media retention.
- Run actual gates, then clean install/check and CRC/source/build verification. Only after these pass, verify/stop the exact owned predecessor, preserve the latest DB and bundle, activate locally and read back before reporting success.

## Observed UI amendment — mode-specific next action

The first four new flows completed with unchanged UI, but actual screenshots showed `Audio selesai. Pilih jawaban` on typed fields. The new acceptance assertion failed on the real built app after natural playback (`qa/v10/typed-hint-red.json`), not on a synthetic event or missing selector. Update only the heard-state instruction in `src/components/AudioPrompt.jsx`: text activities say `Tulis jawabanmu`, existing choices retain `Pilih jawaban`. Protect both branches in actual playback tests. No player-state/timer, CSS layout, grading or network guard change is justified by this finding. Preserve the original passing functional flows and the later instruction RED as different evidence layers.
