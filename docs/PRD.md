# Luma — approved web learning build

> **Kontrak prototipe lokal v1, bukan tujuan produk akhir.** Ren telah memperjelas arah produk: platform persiapan ITP, iBT, TOEIC dan IELTS dengan materi sangat luas serta pengalaman belajar menyenangkan seperti Duolingo. Lihat [PRODUCT-DIRECTION.md](./PRODUCT-DIRECTION.md). Scope dan acceptance di bawah tetap menjadi catatan v1; kurikulum/engine ujian memerlukan PRD implementasi berikutnya.

## Contract

Owner: Ren. Approved in chat: web version, multiuser login + server database, learning path, English exercises for Indonesian speakers, XP, streak, hearts, and per-account progress. Workspace explicitly D:/Users/stefa/Project/duolingo-web. Build an original implementation/brand, not Duolingo's proprietary code/assets or backend.

## First release defaults

- Original name Luma; responsive learning-path app with an original small turtle mascot and tactile, rounded controls.
- One authored A1 English course: 4 units × 3 lessons × 6 challenges. Three interaction types: choice, word arrangement, typed translation. Answer explanations and explicit accepted variants.
- Email/password registration and login. HttpOnly cookie sessions, hashed passwords, server-side validation and account isolation. No email verification/reset integration in this release; state that honestly rather than fake a flow.
- SQLite on the server, durable across restart. Browser storage is not the source of truth for progress or XP.
- Server selects current question and grades answers. Incorrect learn answers consume one heart and are requeued until corrected. Five hearts initially. Practice mode costs no hearts and completion restores one (cap five).
- First lesson completion awards20 XP. A completed lesson can earn5 review XP on a later calendar day, at most one XP award per lesson/day. Practice-for-hearts gives no XP. Duplicate submission replay cannot grant another reward. Locked lessons are denied by the server.
- Calendar day and streak use Asia/Jakarta (WIB), explicitly shown. Completing a learning/review/practice session counts as a learning day; same-day repeats do not increment streak. Daily goal options10/20/30 XP.
- Profile: update display name/daily goal, view actual progress, logout. No invented leaderboard users or statistics.

## Acceptance

AC1 register/login/logout through real browser forms; logout revokes server session.
AC2 two accounts cannot read or mutate each other's attempts/progress.
AC3 initial path shows first lesson unlocked; completing it unlocks the next.
AC4 all three challenge types are playable, with keyboard and touch controls.
AC5 incorrect answers show feedback and reduce learn hearts exactly once, then repeat.
AC6 XP, daily goal and streak update from actual persisted server completion.
AC7 identical answer retry is idempotent; changed-payload retry and stale step are rejected.
AC8 refresh resumes an active attempt, and logout/login/server restart preserve progress.
AC9 zero hearts blocks learning answers; heart practice remains usable and refills on completion.
AC10 clear loading/error/retry states, no dead CTAs; mobile320–390px and desktop tested.
AC11 validation, password hashing, request-size limits, origin checks, auth rate limits, security headers.
AC12 real test/build/E2E output, screenshots, README, locally running app and source delivery.

## Deliberately excluded

Full103-type parity, copied course bank, Birdbrain/LLM/video-call, music/math/chess, payments, subscription unlocks, social leaderboard, push/email, offline sync, admin CMS, public production deployment and third-party auth. This is a functional local multiuser release, not a claim of production hardening or equivalence to Duolingo.

## Architecture

React + Vite frontend; Express5 JSON API and static serving; Node native SQLite, crypto.scrypt, opaque database-backed sessions. Single origin. Every lesson/session mutation is server-authoritative and transactional. Tests use isolated in-memory or test-only databases, never real account data.

Reference: ../duolingo-rea/reports/00-executive.md:7–18 informs separation of content, progress, session and challenge. The reward/heart rules above are Luma's declared design, not reverse-engineered official rules.
