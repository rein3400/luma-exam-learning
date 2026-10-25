# Verification — phase7 Listening candidate

## Identity and scope

- Candidate release: **Luma1.7.0**, source-bound gate observed `2026-10-24T22:01:02.993Z` using `v26.12.1`.
- Local workspace: `D:/Users/stefa/Project/duolingo-web`; candidate bundle `qa/v8-dist`, never the current live `dist` during tests.
- This document records candidate acceptance, not a deployment claim. Packaging and later live receipts belong in `qa/v8/delivery-manifest.json`, `live-check.json`, `migration-live-readback.json` and `final-handoff.json`.
- Full product goal remains open. Original synthetic Listening is not a complete section, calibrated score, independently approved curriculum or human-reviewed acoustic recording.

## Delivered behavior

- Two original iBT lessons/six questions each: appropriate responses and short-conversation detail/meaning. Twelve actual mono16-bit22050Hz PCM clips are shipped with private scripts and provenance.
- Total exam previews: **38 lessons/228 questions**, including12 audio questions and12 distinct active clips. Nine word-recovery activities and all previous published objects remain; legacy72 A1 questions are separate.
- No autoplay. Actual play/pause/restart, visible loading/error/reload, completed-playback UI guard and post-answer transcript. A local ended event is not claimed as proof a human listened.
- Account-owned snapshot playback uses exact digest-checked files and real GET/HEAD/Range responses. Unknown/cross-owner/traversal-shaped requests are rejected; filenames and scripts are not public question metadata.
- Missing/corrupt media blocks a new grade atomically, including final progress/XP/review completion. Exact receipts replay without regrading; restoring original bytes permits retry. Fault tests never modify shipping media.

## Executed gates

- **107 native cases**; all94 predecessor identities retained. No failure, cancellation, skip or TODO.
- **24 browser scenarios**; all22 predecessor identities retained. No retry, flaky case, skip or runner error.
- The six appropriate-response questions run through desktop keyboard controls; the six conversation questions run through320px touch controls. Every new clip is decoded to a natural ended event at normal rate. Wrong-answer repeats produce14 observed completed plays across12 unique questions; these repeats are not new material.
- Browser failure/reload/recovery, pause/restart, selection-before-listening denial, post-answer transcript, wrong selection styling, saved completion, reload and course isolation are exercised through the actual UI.
- Existing word scenarios are still bounded to their original four-lesson unit, not accidentally expanded to consume future lessons. Their old identities and assertions remain.
- Original1.6 backend/content,18 byte-verified files, creates meaningful progress, review history and an active word session before upgrade. Exact schema/rows are preserved before resuming through the current API. No fake progress inserts substitute for this migration fixture.
- Content CLI, Vite candidate build and dependency audit exited0; audit reported0 vulnerabilities. The173-file code/content/test manifest stayed unchanged across the complete gate.
- Native case identities, browser statuses, commands, source hashes, content totals, original object preservation, SQL equivalence and actual playback records are reconciled by `qa/v8/verify-final.mjs`; it executed successfully, not just syntax-checked.

## Findings resolved and boundaries

- Audio schema and projection introduced through RED→GREEN; private paths/transcripts/voice internals stay out of ungraded questions.
- File allocation is bounded before reading oversized media; an observer of the actual file-read boundary proves the branch.
- A copied missing-final-availability-guard mutant fails the intended completion assertion. This diagnostic witness is not an extra native application case.
- A valid private media file beneath a dot-prefixed ancestor initially failed delivery. A scoped `sendFile` root fixes resolution while retaining `dotfiles: deny` and digest-only filenames.
- Wrong audio answers initially retained a green selection check; the audio-specific wrong state now shows a cross and error color. The ended timer's rounded-total mismatch was reproduced and corrected.
- Desktop transcript visibility required actual center-scrolling past a fixed footer. The initial visibility-only scroll was insufficient; no speculative CSS-clipping fix was credited. Final desktop/mobile screenshots were inspected.
- Windows script-file invocation was blocked by host policy; ordinary interactive System.Speech commands generated real clips without changing execution policy. Failed editor temporary files were preserved outside the shipping tree.
- Unprompted local dictation covered all12 clips but contains recognition errors; this is partial evidence, not verbatim acoustic certification. An additional audio/video-model check was unavailable because Codex Responses rejects video input. No new provider or paid service was configured, and no human/independent approval is claimed.

## Release acceptance still separated

The clean source package must rerun install and the complete107+24 check with matching identities/builds. The owned predecessor service must then be verified, backed up, replaced and read back. No SQL migration is expected: preserve every pre-existing table, SQL definition and row, including review history. Do not create disposable accounts in the live database for screenshots. A loopback URL remains laptop-only, not public deployment.
