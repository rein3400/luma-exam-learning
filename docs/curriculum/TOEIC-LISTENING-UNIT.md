# Dengar pesan, tentukan tindakan — TOEIC workplace Listening

## Scope and source

ETS lists **Part 2: Question-Response** and **Part 4: Talks** within TOEIC Listening.[9] This unit uses the underlying response/message comprehension skills as a learning direction. It does not reproduce official questions, recordings, pacing, choice delivery or multi-question task grouping.

The two new lessons contain six questions each, with twelve new original synthetic clips. At the phase8 delivery target, Luma has40 exam-preview lessons/240 questions and24 distinct active audio clips across the first iBT and TOEIC units. Legacy A1 remains separate. The TOEIC LR course has eight lessons; Speaking/Writing-only profiles remain planned.

## Progression and beginner strategy

**Respons kerja, bukan sekadar kata** — `LIST-03`, `LEX-04`

1. Who: identify a person offering to train new staff, not a place or a past schedule change.
2. Where: identify where badges should be left, not when visitors arrived.
3. Why: identify the reason a revised list has not been distributed.
4. Recognize an indirect decline that offers to seek a replacement.
5. Accept an honest lack of a confirmed date as a relevant answer, rather than inventing one.
6. Recognize a prerequisite check before deciding whether a larger room is needed.

The lesson starts with explicit question functions and moves to indirect but relevant responses. All three choices are visible text. A response can be appropriate without beginning yes/no or repeating the prompt's main noun. Offering help is not treated as proof that an assignment has been confirmed.

**Pesan singkat, langkah berikutnya** — `LIST-02`, `LIST-03`, `EXAM-04`

1. Recruitment voicemail: identify the requested email reply; interview delivery changes but its time does not.
2. Shuttle notice: identify the updated platform rather than the original one; the departure time is unchanged.
3. Workshop reminder: link charging a laptop beforehand to limited sockets; handouts are still supplied.
4. Equipment update: distinguish inspection from completed repair and an expected part arrival from confirmed collection readiness.
5. Studio welcome: identify the introductory presentation before the demonstration; no visitor production-room tour is invented.
6. Lunch-service message: identify instructions to confirm a provisional booking, not a final confirmation or closure announcement.

These one-speaker messages carry multiple facts instead of merely lengthening a question with filler. The questions separately target an action, changed location, reason, current status, sequence and main purpose. There is one question per clip in this scaffold; it is not a full Part4 task or Listening section.

## Media and interaction

The existing1.7 engine handles private hash-addressed PCM audio, same-account snapshot playback, objective choice grading and post-answer transcripts. No new service, dependency, DB schema or scoring rule is required. Production server/src changes are not part of this slice unless an actual new acceptance failure requires a separately recorded amendment.

The learner chooses when to play, pause or restart. Normal UI waits for natural playback completion before a new answer; the backend checks real media availability before grading, but neither mechanism proves a human listened. Replays and post-answer reading are allowed learning aids, not official test rules.

Scripts were newly authored for Luma and rendered with installed offline Windows System.Speech voices, normal rate, English US. File format/duration/energy/clipping/hash checks and actual browser decoding are mechanical evidence. Unprompted local dictation remains imperfect and is not a human acoustic review. No official recording, proprietary bank, voice-engine binary, credential or other project's Cloudflare object is imported.

The first draft clip produced a poorly recognized opening. The same original script was revoiced with the other installed voice; blind local dictation then recovered its words. Both actual outputs and transcripts were retained, and final evidence was bound to the selected digest. That is a bounded producer improvement, not independent acoustic certification. No previously published audio was regenerated or replaced.

## Content and persistence safeguards

All pre-existing course objects and the original twelve audio files/metadata remain unchanged. Only the TOEIC pack grows, with a truthful preview coverage note; the shared media manifest appends the new entries. A different voice or encoding is not counted as new content.

Actual archived1.7 backend/JSON and hash-verified original media create meaningful old learner state before upgrade. Historical fixtures explicitly share immutable digest files: every shared file must match its predecessor archive hash before being copied into the isolated old runtime. This avoids repeatedly shipping duplicate audio binaries without substituting current unverified media for old bytes.

Separate upgrade cases protect TOEIC progress/reviews/an active evidence attempt and an already-started iBT audio attempt with its exact acknowledged transcript receipt. Current actions continue through real APIs, not inserted progress rows. Account/course isolation and existing review/reward rules remain.

Browser acceptance uses the unchanged player on desktop and320px touch. Every new question must be played naturally, with actual served digests and progress timing. Long transcripts must be readable to their final line above the fixed footer after ordinary scrolling. A genuine completed answer is accepted by the server but its browser acknowledgement is deliberately hidden; normal retry must return the identical receipt without a second completion, reward or review change. The hidden response is real, not a fabricated success.

## Limits

This is an internally reviewed learning preview. No human or independent acoustic/pedagogical approval, full-test simulation, score calibration, varied-accent claim, recording or open-response grade is provided. Extensive curricula, other Listening branches and productive skills remain unfinished. Physical mobile devices, Safari/Firefox and public hosting are separate acceptance surfaces.

## Sources

[9] https://www.ets.org/toeic/about/listening-reading.html — About the TOEIC Listening and Reading Test
