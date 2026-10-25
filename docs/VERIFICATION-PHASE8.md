# Verification — phase8 TOEIC workplace Listening

Source-bound candidate gate: **2026-10-24T23:25:19.583Z**, release1.8.0, Nodev26.12.1.

This records the candidate gate, not an independent pedagogical/acoustic approval or the completed product. Clean-package and live-activation acceptance have separate final receipts under `qa/v9/`; their later execution must not be inferred from this document alone.

## Delivered slice

- Two original TOEIC LR lessons,12 questions/12 new actual synthetic PCM clips: responsive workplace questions, then longer one-speaker messages.
- Current authored preview catalog:40 exam lessons/240 questions;24 distinct audio clips across iBT/TOEIC; nine word activities. Nine profiles: six playable previews and three planned-only. Legacy A1's72 exercises are separate.
- All published prior objects, original twelve media files and metadata retained. Production `server/` and `src/` bytes are identical to1.7. No schema, dependency, public-hosting or scoring change.
- Source9 task-family citation verified with quoted evidence. Written choices, replay and one question per clip are explicitly scaffolds, not exact Part2/4 simulation.

## Actually executed

- **111 native cases passed**, preserving all107 predecessor identities. Tests import real publisher/grader/HTTP/database paths. No skipped, failed, cancelled or todo cases.
- **26 browser cases passed**, preserving all24 predecessor identities. One successful attempt per case; zero unexpected, skipped or flaky results.
- Every new question played through normal controls at rate1 with advancing time and natural ended; bytes/durations matched published metadata. Desktop completed all six response questions;320px touch completed all six longer-message questions. Existing iBT playback also reran.
- Wrong-answer repetition, pause/restart, unavailable-media recovery, reload, completed-state persistence and course isolation were exercised. Long message endings remained reachable and readable above fixed feedback after ordinary scrolling; screenshots inspected. No layout fix is claimed.
- A genuine final answer was accepted by the backend and its response hidden from the browser. Normal retry submitted the identical full payload/requestId and returned the identical receipt; completion, XP and review readback were unchanged by the retry.
- Actual archived1.7 runtime creates nonempty TOEIC progress/reviews plus an active Reading attempt before reopening the same DB with1.8. A separate old iBT audio attempt retains its bytes/captured transcript and exact receipt after expansion. Shared historical WAV files are copied only after matching their predecessor archive digests.
- Native syntax, content validation, isolated production build and dependency audit ran; audit reports zero vulnerabilities. Live1.7 bundle remained untouched throughout candidate testing.
- Additional real-API probe verifies valid owned TOEIC media against known-other-lesson, cross-owner, non-audio and unauthenticated controls. It is not counted as another native application case.

## Preserved RED and bounded recovery

- Missing new unit: intended RED before publication, followed by GREEN.
- The explanation for an offered training role originally overstated confirmation; semantic RED guarded the correction. An offer is a relevant response, not proof of a confirmed assignment.
- Initial full suite exposed seven intended count/coverage transitions. Original shipping assertions were scoped to Reading lessons; exact current totals/availability changed without relaxing grading or media guards. Full111-case suite then passed.
- First synthetic draft voice for one new clip yielded an unclear unprompted-recognition opening. The same original script was revoiced before publication; both outputs and real recognition reports remain retained. Final evidence is bound to the selected digest. Previously published audio was not changed.
- The first final-gate consumer incorrectly compared raw producer turns containing `voice` with captured transcript turns intentionally containing only `speaker,text`. The consumer failure and original script remain retained. The corrected verifier separately checks full raw producer/manifest identity and the declared snapshot projection, then reran against the unchanged successful full-suite artifacts. This was not an application defect or waived assertion.

## Evidence boundaries

Mechanical waveform checks, actual browser decode/playback, internal semantic review and imperfect unprompted Windows dictation are separate evidence. No human acoustic review, independent pedagogical approval, calibrated official score, complete section simulation, broad-accent coverage, real recording or open-writing feedback is claimed.

Authoritative workspace receipts: `gate-final.json`, `native-command-final.json`, `runtime-review.json`, `media-checks-final.json`, `recognition-final.json`, `media-membership-check.json`, and `verifier-recovery.json`. After a successful clean install and local cutover, consult `delivery-manifest.json`, `live-check.json`, `migration-live-readback.json` and `final-handoff.json`; accounts/QA captures are excluded from the source ZIP.
