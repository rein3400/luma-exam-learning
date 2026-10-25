# iBT word recovery and contextual unit — Phase 5

> Execute the standing goal directly with vertical RED→GREEN steps. Scope is local, original learning content and one needed interaction; no new services/dependencies, external bank imports, public deployment or provider/account changes. Internal review is disclosed; prior provider failures are not independent approval.

**Goal:** implement usable word-recovery micropractice and four original iBT lessons without breaking published questions, private attempts or progress.

**Architecture:** add `kind: word` with public `completion: {prefix, missingLetters}` and exactly one `{{word}}` marker in the context source. Private accepted values are complete lowercase words. The learner types only missing letters; the client submits prefix plus tail and the real server grades the complete word. Existing snapshot/receipt/reward paths remain authoritative.

**Stack:** existing Node/React/SQLite/Playwright. No added package. Candidate `qa/v6-dist`, evidence `qa/v6/`, normal-guard fixture port4326.

## Frozen acceptance

- WR1: grader accepts only complete matching alphabetic words, with case and surrounding-space tolerance; rejects punctuation, embedded spaces, digits, arrays, wrong prefix/length, malformed completion metadata and other wrong answers. Full word, not suffix, is the API answer contract.
- WR2: public projection returns only copied prefix/length metadata, never accepted words, explanations or private flags. Legacy projection stays unchanged.
- WR3: publisher requires exactly one marker; lowercase alphabetic prefix1–12, integer missingLetters1–12, full length at most20; every key must match prefix and length. No unsupported completion properties, completion on other kinds, or word options/tokens/word-limit policies. All word contexts in this slice are standalone, not a source document containing the full target word.
- WR4: actual browser shows a fixed noneditable prefix and labelled inline missing-letter input in full context. It states to type only the tail, displays letter count, denies incomplete/oversize/non-letter input, supports keyboard/touch, and never silently truncates a full word into an apparently valid tail. Wrong feedback gives the complete word. Retry submits the same reconstructed payload/receipt; reload restores acknowledged server step.
- WR5: four iBT lessons/six questions each cover word recovery, everyday messages, academic purpose/vocabulary/paraphrase, and context-aware sentence building. The single-word drills are not a full official multi-gap/adaptive task, full section, or score predictor. All v1.4 published objects/IDs remain intact.
- WR6: source-context internal review covers every new key, competing completion, alternative arrangement and response instruction. Changed prefix masks alone must not count as fresh content for an otherwise identical context/target.
- WR7: real APIs prove public privacy, wrong-word penalty, exact replay, ownership, metadata/key snapshot immutability and database reopen. Use actual archived predecessor backend for upgrade tests now that grading/validation changes; do not call current backend a byte-identical old runtime.
- WR8: all new lessons finish in real desktop/mobile UI. Existing native/browser identities and normal guards remain. Source/word text is readable at320px, and new CSS must not regress existing lesson types.
- WR9: verified current-source gates, clean ZIP installation/check/build equality, SQLite backups and owned local replacement/readback precede release. No fake learners in the live database. Full curriculum/media goal remains open.

## Task sequence

1. Freeze v1.4 source/archive/build and native baseline. Copy published pack fixtures and archive-extracted server source with a SHA manifest to `tests/fixtures/runtime-v1.4/`; prove previous unchanged server releases if using it with earlier content fixtures.
2. Create `tests/word-completion.test.js`. First exercise real `gradeAnswer` with admitted `study` and a punctuation negative that the old tolerant path incorrectly accepts. Capture intended RED, then add bounded word grading.
3. Add a public-projection tracer with a private extra completion field and mutation check; capture missing-public-metadata RED, implement whitelisted deep copy.
4. Add a real `validateCoursePack` admission tracer, then invalid-context/metadata/key cases with an admitted control. Capture genuine negative-guard failures before adding the schema rules. Keep unsupported media denied.
5. Add a missing `ibt-current-2026-v1-u2` publication test, then append original content using existing kinds plus word recovery. Preserve all published objects and validate each accepted key through the actual grader. Reconcile final counts to36 lessons/216 exam challenges, legacy72 separate.
6. Add API tests for wrong/replay/owner/snapshot/reopen; use original archived server bytes for nonempty old-to-new content/runtime upgrade. Retarget earlier old-pack fixtures explicitly rather than claiming old-runtime equivalence after server edits.
7. Create `tests/e2e/word-completion.spec.js`. Run the missing-input UI RED on an isolated candidate, then modify `src/pages/Session.jsx` and add scoped `src/word-completion.css`. Test fixed prefix, full-payload submission, failed acknowledgement, letter constraints, full-word feedback and reload. Traverse all four lessons through visible controls; retain other projects.
8. Check contextual dedup against an otherwise identical copied word item with a changed legal prefix/length. A different cue is not a new contextual target. Preserve positive control and intended duplicate diagnostic.
9. Review all24 authored questions; document genuine corrections without counting schema success as pedagogical approval. Run every native test, actual content CLI, isolated build, full browser suite and audit; enumerate unique cases and zero skip/retry/flaky counts.
10. Update docs/version, package complete source including frozen runtime fixtures but no private data, run clean install/check and compare builds. Back up SQLite, stop only proven owned predecessor, publish verified bundle and fresh loaded catalog, then read back listener, rendered assets and exact data. Deliver the bounded playable result; do not announce full-goal completion.

## Files

Modify `server/grading.js`, `server/content-validation.js`, `src/pages/Session.jsx`, `content/exams/packs/ibt-current-2026.json`, count contracts and Playwright config. Create scoped word CSS, word grading/schema/API/content/browser tests, predecessor runtime fixture, curriculum notes and phase verification. Reuse existing learning transactions/snapshots; no schema migration or learning endpoint rewrite is planned.
