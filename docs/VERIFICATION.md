# Verification — local release

## Observed gates

- Node 26.12.1, npm 12.0.2, Windows.
- `node --test --test-concurrency=1 --test-reporter=tap tests/*.test.js`: **15 passed**, zero failed/cancelled/skipped.
- Vite production build passed.
- Playwright/Edge: **6 passed**, zero failures, flaky results, retries or skips. Browser run began `2026-10-24T02:41:27.763Z`.
- `npm audit --json`: zero reported vulnerabilities for the installed dependency graph at verification time. This is not a guarantee against undiscovered vulnerabilities.
- Actual local service verified at `http://127.0.0.1:3344`: rendered registration form, parsed CSS, self-hosted fonts, served JavaScript bytes equal to local build, no page errors. Read-only smoke test at `2026-10-24T02:46:22.501Z` did not create accounts.

## Acceptance evidence

1. **AC1:** real browser register → logout → login. API test additionally reuses the old revoked cookie and receives 401.
2. **AC2:** second account receives 404 when reading or answering the first account's attempt; progress/XP remains account-specific.
3. **AC3:** locked second lesson denied by server; first completion unlocks it in API and browser.
4. **AC4:** choice, arrangement and typed translation exercised through browser. Native Enter activates submission; emulated mobile touch activates navigation and lesson start.
5. **AC5:** incorrect answer consumes one heart, shows explanation, queues the question again; repeated identical acknowledgement does not consume another heart.
6. **AC6:** actual completion updates persisted XP, daily activity and streak. Clock-injected native API tests cross midnight WIB and a multi-day gap.
7. **AC7:** identical request replay returns the stored response; changed payload with same ID and stale step are rejected. Browser forwards a real answer to the server, deliberately loses its acknowledgement, then retries without another penalty.
8. **AC8:** browser refresh resumes the attempt and completed result; logout/login retains progress. A file-backed SQLite database is closed/reopened; the same cookie then reads the same account and progress through the actual dashboard API.
9. **AC9:** zero hearts blocks a learn answer. Practice can be started, completed, and grants one heart without XP or lesson unlock. Browser also tests failed practice start → visible error → successful retry → resume original lesson.
10. **AC10:** desktop 1440px, tablet 768px, mobile 390/320px. Actual screenshots inspected. Browser tests cover offline dashboard retry, failed login, collapsed-nav accessibility and horizontal overflow. This is browser emulation, not testing physical phones or every browser.
11. **AC11:** password scrypt hash, private cookie flags, request-body size, origin rejection, unauthenticated denial, profile validation, auth/API rate limiting and security headers exercised.
12. **AC12:** working build, real browser/API outputs, screenshots, README and running loopback service. Source packaging must exclude dependencies, database, secrets and generated output; its separate delivery manifest records archive integrity and clean-install verification.

## Scope and limits

The original RED runs and harness failures are retained in the development checkout's `qa/` and session records. Two early failures were fixture issues (reading the route before navigation, API cookie creation without reloading an existing SPA), not production bugs. Later tests reproduced and verified actual fixes for hidden practice-start errors, unnamed tablet navigation, malformed JSON200 acknowledgements and unbounded request waits.

Verification used synthetic accounts and isolated test databases. No production users, external API integrations or public deployment were tested. No independent reviewer approval was obtained; implementation and verification were performed directly after earlier delegation failed. Source is not committed or published to a Git remote. This is a local playable release, not production-security certification or Duolingo feature parity.
