# Dari suara ke makna — first playable Listening

## Scope and source boundary

This original unit belongs to the disclosed `ibt-current-2026` working course. ETS lists **Listen and Choose a Response** and **Listen to a Conversation** among its Listening task families.[26] Luma uses these as a direction for foundational skills, not as permission to copy official recordings/questions or claim an exact test-format simulation.

The unit contains two lessons, six audio questions each. At the phase7 delivery, the course had eight lessons and the six active exam previews totalled38 lessons/228 questions. The12 new exercises include12 distinct original recorded synthetic clips, not transcript-only placeholders or reused encodings counted as extra material. Legacy A1 remains separate.

## Learner progression

- **Dengar maksud, pilih balasan** — `LIST-03`, `LEX-04`: react to a request, a found-item statement, an either/or question, a practical problem, a polite `Would you mind` request and a request for information. Choose a contextually appropriate reply rather than a word-overlap distractor.
- **Percakapan pendek, detail penting** — `LIST-02`, `LIST-03`: distinguish a proposed meeting place, a submission alternative, registration versus lecture time, a borrowing exception, an undecided plan and a stated improvement to a group presentation.

The latter lesson adds a second speaker and asks for detail or meaning from the actual conversation. It does not claim long academic-talk organization, varied accents, noisy-real-world listening or a complete section. Course progression, review, hearts and XP use the existing rules without a special audio reward.

## Playback and feedback contract

No autoplay. A learner deliberately plays, pauses or restarts the clip; completion of real local playback enables a new UI answer. This is a learning affordance, **not server proof that someone listened**. The server independently requires a verified available asset before a new grade. An error remains visible and provides a normal reload-audio button. Reloading an unacknowledged question requires playback again while preserving server progress.

The selected incorrect audio answer becomes visibly incorrect, rather than retaining a green check. After grading, that question's transcript appears as explanatory learning support. It is omitted from public questions before the answer and is not confused with the answer key. Reading a transcript after an error and replaying are deliberately allowed in this preview; official exam playback rules are not simulated.

## Media provenance and boundaries

All scripts were newly authored for Luma. WAV files were actually generated offline with installed Microsoft David Desktop and Microsoft Zira Desktop, en-US, using Windows System.Speech at its normal rate. Only resulting original clips and their private script/provenance manifest are distributed, not a speech engine. Normal app playback needs no Windows synthesizer, subscription or new external service.

The private `content/audio/manifest.json` maps asset identities to lowercase SHA256 WAV filenames. Files are mono16-bit22050Hz PCM. Producer checks use actual frames, duration, energy, clipping fraction and hashes. The Node publisher independently validates format, bounded size, metadata and file integrity; browser acceptance decodes and plays all12 original files to natural ended events at normal rate. A different hash, voice or padding alone is not new curriculum: dedup resolves the spoken script.

**Quality limitation:** unprompted local Windows dictation was run on every clip, but its output contains recognition errors. It is retained as partial acoustic evidence, not a verbatim transcript certification. A separate video/audio-model inspection was unavailable because the configured Codex Responses provider rejects video input; no provider/account was changed. There has been no human or independent acoustic/pedagogical approval. Technical media checks do not establish professional voice quality, official difficulty or score calibration.

## Internal semantic review

- A request to save a seat is answered by agreeing to keep one; room location and seat delivery are unrelated.
- A found notebook calls for checking ownership, not commenting on the desk material or a favourite colour.
- Morning versus afternoon use of equipment needs a choice between sessions, not another use of either keyword.
- A paper shortage is addressed by bringing paper; the entrance time and printing a name do not resolve it.
- `Not at all. Let me move it.` expresses willingness in response to `Would you mind`.
- A book-order enquiry takes an update about collecting it, not coffee or a train.
- The courtyard answer is explicitly a **suggestion**. No agreement or definite meeting is invented.
- Email is a requested alternative; the promised receipt confirmation is not treated as already received.
- Registration is explicitly two thirty in the afternoon; the lecture still starts at three.
- The restriction applies to this dictionary copy; another ground-floor copy is expressly borrowable.
- Waiting for a work schedule leaves the concert decision undecided; there is no purchased ticket or cancellation.
- Rehearsing handovers concerns transitions between speakers, not an unstated change to duration or slides.

These are internal item-by-item decisions, not independent review. Original1.6 units, lessons, questions and text stimuli retain their identities and content.

## Persistence and operational constraints

Playback is authenticated and bound to the account-owned attempt's question snapshot, not merely the selected course or a raw filename. GET, HEAD and Range carry actual digest-checked WAV bytes. The snapshot pins the original digest and copied transcript through catalog edits and reopen. Keep old digest files while any attempt can reference them; do not garbage-collect audio solely because a catalog entry disappears.

Missing/corrupt media refuses a new grade before cursor, hearts, progress, reward, schedule or receipt changes, including the final completion boundary. Exact previous receipts still replay without regrading. Fault probes use copied private media; shipping/live clips are never corrupted for tests. A scoped send-file root preserves dotfile denial without accidentally treating a private ancestor directory as the requested filename.

There is no DB schema change, production clock hook, new public media directory, recording, speaking assessment or open-writing grade. The full curriculum remains unfinished. Restore decisions after new learner activity require care: do not run the pre-audio backend against newer audio attempts or silently discard post-release progress.

## Sources

[26] https://www.ets.org/toefl/test-takers/ibt/about/content.html — ibt-content
