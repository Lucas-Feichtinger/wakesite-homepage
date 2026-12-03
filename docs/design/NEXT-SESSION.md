# Next session: handoff

Written: 2026-12-03. Read this first, then `process-backlog.md` and `2026-11-10-launch-tickets.md`.

## State

All work up to the 2026-12-02 refactors is committed and pushed (`b53a260` on `master`).
Last known checks (2026-12-02, not re-run): frontend build, lint, 107 tests green; backend unit tests 125/131
(the 6 `@MicronautTest` tests need `backend/.env.test`). Highest Flyway migration: V19.

## 0. Owner actions (not coding)

1. **SECURITY: secrets were pushed.** `b53a260` contains `.claude/settings.local.json` and `.claude/settings.local.json.bak`
   with values for `PGPASSWORD`, `JWT_SECRET` and another `PASSWORD` (inside saved Bash permission rules).
   - Rotate all three (new JWT secret, new Postgres password(s), incl. the Pi if shared).
   - Untracked + gitignored 2026-12-03 (staged, not committed yet). Still in history until purged.
   - Optional: purge from history with `git filter-repo` + force-push (owner only).
2. Create `backend/.env.test` with `TEST_DB_PASSWORD` (Postgres 17 is running). Unblocks the 6 context tests and the
   first real-DB run of the booking lock and AFTER_COMMIT mail.
3. **IMPORTANT, deferred 2026-12-03: local backend + DB setup.** The owner can't run the backend or edit the DB on the
   current machine yet. Until then nobody can run the backend locally, the 6 DB tests stay red and admin pages can't be visually checked.
   To do when the owner is ready: `backend/.env` from `.env.example` (new `JWT_SECRET`, `ALLOW_CORS`/`FRONTEND_URL` =
   `http://localhost:5173`), create the DB in pgAdmin, `backend/.env.test`, then `cd backend; .\gradlew.bat run`.
   Laptop state: Java 21, Postgres 17 (service running), pgAdmin 4 present; `JAVA_HOME` + PATH (Java, psql) set for the user on 2026-12-03.

## 1. Coding next steps (launch tickets)

Ticket status (checked in code 2026-12-03):

| Ticket | Status |
|---|---|
| L-04 overbooking race | done in backend refactor (`pg_advisory_xact_lock`); real-DB concurrency test still missing |
| L-08 rate limiter behind proxy | done (last `X-Forwarded-For` entry, trust flag); confirm the Pi proxy setting at go-live |
| L-10 green baseline | done except the 6 DB tests (owner action 0.2) |
| L-13 session handling | 401 handling fixed (F1); token refresh still open |
| L-16 frontend tests | Vitest + RTL in place (107 tests); checkout flow coverage still thin |
| L-24 repo hygiene | done 2026-12-03 (staged, uncommitted): untracked `graphify-out/`, `database/build/`, `.claude/settings.local.json*`; root `.gitignore` extended; `frontend/.pretttierrc` deleted |
| L-14 upload hardening | done 2026-12-03 (uncommitted), `2026-12-03-launch-parallel-batch.md` |
| L-09, L-06 | code parts done 2026-12-03 (uncommitted); content parts open (newsletter, testimonials, legal pages, og:image) |
| L-05 cancellation | done 2026-12-03 (uncommitted), `2026-12-03-l05-booking-cancellation.md`; real-DB test of the SQL still open |
| L-01, L-02, L-03, L-07, L-11, L-12, L-15, L-17-L-20 | open |

Recommended order:

1. **Phase 2b booking calendar final round: done 2026-12-03 (uncommitted)**, tests 123/123, review approved. Open: browser check of the phone dot in `lift-rental-picker.tsx` at 320-375 px (`mockshot.mjs`), documenter, then mark the design doc done.
   (`calendar-session-block.tsx` `getStatus` ignores `session.status`); phone icon overlap in `lift-rental-picker.tsx`
   (option B: dot under the number). Then visual check, documenter, mark the design doc done.
2. **No owner input needed, can run in parallel:**
   - L-09 (code part): `index.html` title "frontend", `lang="en"`, zoom disabled, no meta/OG tags; styled `/unauthorized`.
   - L-14 upload hardening: content (magic bytes) check, write the file after the DB row or clean up on failure.
   - L-15 CI: GitHub Actions for backend tests + frontend build/lint/test.
   - L-06 (code part): self-host fonts/images (Unsplash still used in 5 homepage files), click-to-load map.
3. **Need owner decisions first:**
   - L-01 payment + L-11 admin orders view (Q1).
   - B1 `/price-orders` decided 2026-12-03 by owner: **keep as is** (customers order online, cash payment on arrival is
     an accepted option; orders stay CONFIRMED and coupons are minted immediately). Accepted risk: unpaid coupon codes are
     valid; staff must check payment before honouring them. Revisit with L-01.
   - L-03 demo accounts (Q3 / B5).
   - L-02 real email (Q4). (L-05 done; its mails go live with L-02.)
   - Refactor leftovers: B2b VIP coupons, B8 assigned employees API, B10 lowercase emails, prices as numbers, F9 lift preference.
4. Redesign: phase 2c checkout + account done 2026-12-03 (uncommitted, `2026-12-03-phase2c-checkout-account.md`). Next: auth pages (option B, needs photo decision Q8), then phase 3 admin/staff.

## Tools and how-to

- Secret guard: `.githooks/pre-commit` blocks commits that track `.env*` (not `.env.example`), `.claude/settings.local*` or `graphify-out/`.
  Enable once per clone: `git config core.hooksPath .githooks`. CI (L-15) should run `sh .githooks/pre-commit` too.

- Visual check scripts: `docs/visual-check/shot.mjs`, `mockshot.mjs`, `checkoutshot.mjs` (logged-in + checkout/account mocks; outdir as `C:/...`); run from Git Bash with `MSYS_NO_PATHCONV=1`,
  dev server on 5180 (`cd frontend && npx vite --port 5180 --strictPort`; stop it afterwards).
- Java 21: `export JAVA_HOME="/c/Program Files (x86)/Java/jdk-21.0.10"; export PATH="$JAVA_HOME/bin:$PATH"`, then
  `cd backend && ./gradlew.bat test --console=plain`. psql: `C:\Program Files\PostgreSQL\17\bin`.
- `gh` CLI is not installed (repo visibility unknown).
- Docker Desktop 4.101 + WSL 3.0.5 installed 2026-12-03 (system-wide, via winget). CLI: `C:\Program Files\Docker\Docker\resources\bin\docker.exe`;
  on PATH only in new shells. Needs a reboot + first start of Docker Desktop (licence/sign-in) before `docker run` works.

## Lessons

- Don't tell agents to "run prettier" without a config.
- Breakpoint changes must be checked in every view that uses them.
- Parallel developers: explicit file ownership, own i18n key prefixes, never `git add`/`git rm`.
- Secrets in saved permission rules end up in `settings.local.json`; keep them in `.env` files instead.
