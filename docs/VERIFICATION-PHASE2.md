# Luma 1.2.0 — evidence reading and shipping unit verification

## Workspace result

Executed on 2026-10-24 with Node v26.12.1 on Windows and Microsoft Edge headless:

- 59 unique native unit/integration tests passed; zero failures, cancellations, skips or todo tests.
- 13 unique browser scenarios passed; zero retries, flaky results, skips or unexpected outcomes.
- Production candidate build passed; dependency audit reported zero known vulnerabilities at query time.
- Real content CLI measured nine profiles, six previews, three planned-only profiles, 16 preview lessons and96 original exam-learning challenges. Legacy A1's72 challenges remain separate.
- `qa/v3/gate-final.json` binds runtime/content/test source and actual test identities. Raw reports are `unit-final.tap`, `browser-final.json`, `content-final.json`, `build-final.log` and `audit-final.json`. Earlier candidate/RED receipts remain preserved rather than relabeled.

## What changed

`toeic-lr-v1-u2` adds four original lessons /24 challenges with nine original documents. Eight evidence activities select one supporting sentence in its actual source; the remaining activities are twelve choices and four constrained short answers. The previous published TOEIC objects/IDs are compared against a frozen fixture and remain unchanged.

Evidence IDs are graded exactly within allowed options. The publisher rejects missing/foreign references, inconsistent sentence/body text and incomplete selectable sets. Public projections copy only whitelisted segment IDs/text. A real CLI negative control renames question/document/segment IDs without changing meaning and verifies that the duplicate is still rejected.

Real API coverage includes wrong evidence, human-readable quote feedback, same-receipt replay, account isolation, database reopen, and a later catalog change that must not alter the captured attempt. All preview lessons complete through the normal application APIs; no database edits are used to pretend progress.

## Browser coverage

All four new lessons are traversed through real browser controls across the desktop and320px touch scenarios, with normal API fixture setup only for prerequisites. Existing six legacy and four exam scenarios remain, plus three evidence scenarios:

- Desktop keyboard selection, a genuinely aborted answer request, unchanged retry payload, acknowledged-step reload, completion and next lesson unlock.
- Mobile three-document transfer, source sentence selection, short answers and completed-state reload.
- Mobile middle lessons including a wrong response whose feedback carries the long Flat Direct quote. At maximum document scroll, the final source control remains above the fixed footer; actual screenshots supplement text-range and geometry assertions. This added coverage passed without a speculative layout patch.

A real mobile failure showed retained scroll hiding the next question. A separate keyboard control showed missing focus. Question changes now reset scroll and focus to the heading; native Tab/Space navigation and touch completion were exercised afterward. This is headless mobile emulation, not a physical-phone or Safari certification.

## Content review scope

The implementing agent reviewed all24 new questions, their nine source documents, keys, distractors and explanations. Corrections clarify one separate crate per stand, an explicitly requested afternoon delivery window, and source-wording instructions for closed word answers. Source-bound regression tests recalculate the quotation totals from the actual authored sentences.

The separate AI audit failed with a provider billing error and returned no substantive findings. There is **no independent pedagogical approval**. `qa/v3/semantic-review-final.json` binds the internal review notes and exact source; it is not an extra passing test or an official-quality certificate. See `docs/curriculum/SHIPPING-UNIT.md` for progression and limits.

## Delivery and live boundaries

The source package must pass CRC/member/hash checks, extraction without cached dependencies/build/data, `npm ci`, and `npm run check`. Its clean build must match the tested candidate. The separate `qa/v3/delivery-manifest.json` records those actual outcomes; they are not inferred from workspace tests.

Local refresh requires verified online and quiescent SQLite backups, confirmed exit of only the task-owned predecessor, preservation of the old bundle, and byte-verified candidate publication. Live acceptance checks the new listener's owner, actual registration UI, parsed styles/fonts and served JS/CSS hashes. Pre-existing database rows/columns are compared with the backup. Live smoke does not manufacture a learner account; authenticated learning is tested on isolated real application servers. Live receipts are separate from this workspace document.

The full product goal remains open: deep curricula across every selected exam variant, Listening media, Speaking/recording and validated extended-writing feedback are not completed by this unit. No public deployment, Git remote, hosted CI, official score/band prediction or new paid service was created. Historical verification documents remain historical, not current release totals.
