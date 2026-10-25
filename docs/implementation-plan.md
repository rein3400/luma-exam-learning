# Luma Web Implementation Plan

> For Hermes: implement task-by-task with RED→GREEN and real browser verification. Prior delegated workers failed billing; execute directly, do not claim independent reviewer approval.

Goal: ship the approved playable multiuser language-learning web app.
Architecture: single-origin React app served by Express; SQLite stores accounts, hashed sessions, attempts, answer receipts, progress, rewards and daily activity. Client never chooses scores, user identity or answer correctness.
Tech stack: Node26, React, Vite, Express5, node:sqlite, node:test + Supertest, Playwright/Edge.

## Task1 — grader tracer

Create tests/grading.test.js first; assert normalize/accepted variants and exact word ordering using fixed expected results. Run node --test tests/grading.test.js to observe intentional RED. Implement server/grading.js; rerun GREEN.

## Task2 — registration tracer

Create tests/auth.test.js against real createApp from server/app.js with in-memory SQLite. Assert POST /api/auth/register201, a cookie with HttpOnly/SameSite, and GET /api/me matches; baseline route404 must fail. Implement server/db.js/auth.js/app.js, exercise password hashing and rejected credentials. Add logout/session revocation and input rejection tests before their respective guards.

## Task3 — learning tracer

Write tests/learning.test.js: real register→start lesson→answer→complete→dashboard; imports server/content.js only for fixture answers, never grading reimplementation. Baseline learning endpoint404 must fail. Implement server/learning.js and routes; test incorrect/requeued question, award once, unlock, other-user404, stale-step409, modified receipt409, zero hearts, practice refill and persistence/reopen. Inject clock into actual Store for streak/day-boundary controls, not sleeps.

## Task4 — content integrity

Author server/content.js (12 lessons,6 each) with original content, explanations, unique IDs and explicit answer sets. Validate all questions through the actual grader, no duplicate IDs, arrange token multiplicity, and sanitized public payloads without correct answers.

## Task5 — UI tracer

Create tests/e2e/app.spec.js before frontend: real registration form expected to be visible; run against an otherwise working API+empty Vite shell and preserve intended missing-form RED. Build src/App.jsx, src/components, src/pages, src/styles.css. Re-run complete register→path→wrong feedback→three types→completion→reload→logout→login at desktop/mobile.
Surface: Explore learning path as primary; Configure registration/profile and focused Learn exercise mode. Three-column desktop, compact mobile bottom navigation. Do not replace the path with a marketing hero/cards.

## Task6 — robustness and verification

Add browser back/refresh-resume, validation, real failed-login, route denial, mobile overflow/keyboard/reduced-motion controls. API suite covers isolation/idempotency and real durable reopen. Run npm test, npm run build and npm run test:e2e on final source. Inspect actual screenshots and browser errors, not only HTTP status.

## Task7 — handoff

Write README and QA result manifest from real outputs. Exclude data, secrets and dependencies from source archive. Start local server on an unused verified port, verify browser flow on built output, provide exact local URL plus screenshot/source. No public deployment/account provisioning without additional scope.
