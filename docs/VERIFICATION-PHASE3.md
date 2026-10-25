# Luma1.3.0 — paired IELTS Reading expansion

## Verified workspace boundary

Current-source receipts in `qa/v4/gate-candidate.json` record66 unique native unit/integration tests and15 unique browser scenarios, all passed without skips, retries or flaky outcomes. All59 baseline native and13 baseline browser identities remain in the executed suites. Build succeeded and the queried dependency audit reported zero known vulnerabilities. These are local Node v26.12.1/Edge headless checks, not hosted CI or public-deployment evidence.

The actual content checker measures nine exam profiles, six previews, three planned-only profiles,24 preview lessons and144 original exam-learning challenges. Legacy A1's72 challenges remain separate. The eight appended IELTS lessons contain48 challenges; counts come from published pack data rather than a roadmap or repeated browser attempts.

## Content and compatibility

- Academic: four original passages in10 paragraph/source blocks;13 choice,7 evidence and4 constrained-text activities. Writer-view labels are deliberately distinct from factual truth labels.
- General Training: nine original notices/messages across four different scenarios;12 choice,8 evidence and4 constrained-text activities.
- Every prior stimulus, unit and lesson in all six published v1.2 packs is compared against a frozen fixture and remains value/ID identical. Added lessons do not rename earlier progress keys.
- The implementing agent reviewed every new question against its actual context. Corrections admit the explicit clock-time alias, disambiguate a street-evidence prompt and remove an unsupported cross-document/visual competence mapping. Each correction retains its failing and passing assertion.
- Source-bound internal review notes and IDs are in `qa/v4/semantic-review-candidate.json`. There is no independent pedagogy approval, official-score calibration or claimed complete IELTS course.

## Nonempty upgrade acceptance

`tests/ielts-upgrade.test.js` copies the actual unchanged backend bytes and loads the byte-preserved v1.2 content packs. Through real APIs it creates a learner with completed Academic lessons, General Training progress and an active snapshotted attempt. After closing that store, the current catalog opens the same real SQLite database and cookie session.

The test resumes the old attempt, checks its original question and step, unlocks the appended units without resetting earlier completions, then reopens again and proves the branches retain different progress/active-attempt states. This is a nonempty content-upgrade fixture, separate from any empty live-database smoke check. It does not simulate progress with raw database writes or fabricated HTTP responses. Runtime/server/UI source bytes remain unchanged from v1.2 for this content expansion.

## Real browser acceptance

Two new scenarios traverse all24 new question IDs in each branch through visible controls: Academic on1440px desktop with native keyboard Tab/Space, General Training on320px touch emulation. Only the already-published prerequisites are established using real normal-guard API calls.

Both scenarios select courses through the actual picker, exercise evidence and constrained-text inputs, reject over-limit UI input, reload acknowledged progress, complete every appended lesson, reload completion, switch to the other branch and verify zero accidental unlocks, then switch back to preserved completion. A deliberately wrong final evidence response is requeued and corrected; its long feedback is inspected against the final source control at maximum scroll. The numeric renewal alias18:00 is actually entered through the mobile UI and accepted by the real server.

Text-range/source bounds, page overflow, focus, viewport presence and server-state assertions supplement screenshots. The desktop writer-view and mobile long-feedback screenshots were visually inspected. No speculative layout patch or authentication/rate-limit relaxation was needed. Existing network-failure/retry, privacy, migration and legacy scenarios still execute. Physical-device, Safari/Firefox, formal accessibility and load certification are not claimed.

## Candidate versus release

At the workspace verification stage the existing v1.2 local bundle remained byte-unchanged. The optional separate AI semantic-review attempt failed with a provider HTTP402 billing error and returned no substantive review or findings. It is not an approval, not evidence that no defects exist, and not a passing test. The authorized preview relies on the disclosed implementing-agent review. Finalization rechecks that all tested runtime/content/test source hashes still match the passing candidate receipts; those raw runs are retained under their original names.

Before local publication, a separate final receipt must bind the unchanged or re-tested source to the clean ZIP installation, complete suite, equivalent build, database backups and owned-service readback. `delivery-manifest.json`, `live-check.json` and `migration-live-readback.json` record those later operations when actually performed; this document does not infer them from workspace success. The full curriculum, media, Speaking and validated extended-Writing goal remains open.
