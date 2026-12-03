# Launch ticket plan

Date: 2026-11-10
Status: draft, waiting on the open questions at the bottom
Basis: read-through of `master` at `ba34b60`. No build or test run was done for this plan (see L-10).

## Goal

List everything that has to be finished before the site can take real customers and real bookings,
ordered so the blocking work is done first.

## What already works

- Public homepage (intro, park setup, gallery, prices, news/events, find-us), German and English, 494 keys each, no missing keys.
- Register, login, password reset flow, account page with booking history and coupons.
- Booking calendar, session booking with gear, lift rental, voucher and VIP/priority orders, coupon redemption.
- Admin: media library, calendar, prices, events, users.
- Backend security basics: role checks on all controllers, Swagger behind ADMIN, rate limit filter on login/register/reset.
- Backend unit tests for auth, booking, pricing, coupons, rate limiting.

## Priorities

- **P0**: launch blocker. Going live without it loses money, breaks a core flow, or is a legal or security problem.
- **P1**: should be done for launch; a short delay is tolerable with a workaround.
- **P2**: after launch.

Size: S = under half a day of pipeline work, M = about a day, L = several days.

---

## P0: blockers

### L-01 Payment: orders and bookings complete without any payment (L)
- **Found:** `PriceOrderService.create` sets the order to `CONFIRMED` and mints redeemable coupons immediately.
  The payment method picker (`payment-method-picker.tsx`) is local UI state and is never sent to the backend.
  `PaymentRepository` is not used anywhere; the `payments` table only holds seed rows.
  Result: any registered user can generate vouchers and VIP tickets for free.
- **Scope:** depends on Q1. Minimum version: orders and coupons start as `PENDING` and only become
  redeemable once staff mark them paid in the admin. Full version: payment provider checkout plus webhook.
- **Acceptance:** no coupon is redeemable before its payment is recorded; a `payments` row exists for every
  order and paid booking; payment method is stored; tests cover unpaid, paid and failed paths.
- **DB:** new migration `V20+` (payment method and status columns as needed).

### L-02 Real email delivery (M)
- **Found:** the only `EmailService` is `LoggingEmailService`, which writes the mail to the log.
  Password reset and booking confirmation mails never reach anyone.
- **Scope:** SMTP implementation behind the existing interface, configured by env vars, logging fallback kept
  for local dev. Mail templates in German and English based on the user's preferred language
  (the reset mail subject is German only today). Add voucher/gift mail to the recipient.
- **Acceptance:** reset and confirmation mails arrive in a real inbox from a staging run; failures to send do
  not roll back the booking; secrets only in env; `.env.example` updated.

### L-03 Remove demo data and default credentials (M)
- **Found:** migrations V1 to V15 insert demo data. `V1` creates `admin@wakesite.com` with password
  `admin123`, an employee and three customers with `test123`, all documented in the SQL, in a repository
  hosted on GitHub. Demo bookings, payments, coupons and events are seeded too.
- **Scope:** new migration that removes or disables the demo accounts and demo rows (existing migrations stay
  untouched); first admin created from env or a one-time setup step; keep real reference data
  (session types, products, prices).
- **Acceptance:** a fresh production database has no login with a known password and no fake bookings;
  dev seeding still possible through a separate, non-production path.
- **Depends on:** Q3 (is there real data on the Pi already?).

### L-04 Overbooking race in session booking (M)
- **Found:** `BookingSessionService.book` reads `bookedCount`, checks capacity, then writes, with no row lock.
  Two simultaneous bookings for the last spot can both succeed. Lift rental has the same pattern to check.
- **Scope:** lock the session row for the booking transaction (or an atomic conditional update), same for rentals.
- **Acceptance:** concurrency test with parallel bookings on the last spot yields exactly one success and one 409.

### L-05 Booking cancellation (M)
- **Found:** `bookings.status` and `cancelled_at` exist and the account page renders a cancelled state,
  but there is no endpoint that cancels a booking, for customers or admins.
- **Scope:** customer cancel up to a cut-off (Q5), admin cancel any time; frees capacity, restores a redeemed
  coupon, sends a mail; define what happens to bookings when an admin deletes or cancels a session.
- **Acceptance:** endpoint, account page button, admin action in the session detail panel, tests for capacity
  and coupon restoration.

### L-06 Legal and privacy (M, plus content from the owner)
- **Found:** no privacy policy page. Footer legal links point to PDFs on `wakeground.at`, and the terms link
  is the same PDF as the legal notice. Google Fonts are loaded from Google's servers (`index.css`), 14 images
  are hot-linked from Unsplash, the map loads third-party tiles. No consent checkbox for terms or privacy at
  registration or checkout. No account deletion.
- **Scope:** Impressum, Datenschutz and AGB as own pages in both languages; self-host fonts and images;
  consent handling for the map or a click-to-load; terms acceptance at registration and checkout;
  account deletion or anonymisation request.
- **Acceptance:** no request to third parties before consent on first page load; legal pages reachable from
  every page; texts approved by the owner.

### L-07 Production hosting, domain and backups (L)
- **Found:** `deploy.sh` ships to a Raspberry Pi Zero in the home network, published under a Tailscale Funnel
  `ts.net` address. No real domain, no backup of the database or the upload directory, no rollback step
  (the script deletes the web root before copying). The health check uses `/api/prices`.
- **Scope:** depends on Q2. Domain and TLS, production env values (CORS origin, frontend URL, JWT secret of
  proper length), nightly database and uploads backup with a tested restore, deploy with rollback, health endpoint.
- **Acceptance:** site reachable under the final domain over HTTPS; restore drill done once; runbook in `docs/`.
- **Note:** agents never run `deploy.sh`; this ticket produces scripts and docs, the owner executes.

### L-08 Rate limiter behind the reverse proxy (S)
- **Found:** `RateLimitFilter` keys on the socket remote address. Behind a reverse proxy every visitor shares
  the proxy address, so 10 login attempts per minute apply to all users together. To be confirmed against the
  actual proxy setup on the Pi.
- **Scope:** resolve the client address from the forwarded header, trusted only from the proxy.
- **Acceptance:** test with forwarded headers shows separate limits per client; spoofed headers from
  untrusted sources are ignored.

### L-09 Placeholder content on the public site (M)
- **Found:** newsletter form only flips local state and stores nothing, with hard-coded English text
  ("Join 3,200+ riders"). Testimonials are hard-coded. `index.html` has the title "frontend", `lang="en"`,
  zoom disabled, no description or social preview tags. The `/unauthorized` route is a bare div.
- **Scope:** remove the newsletter block or back it with a real signup (Q6); real or removed testimonials;
  proper title, description, Open Graph tags, favicon check, `lang` following the selected language,
  zoom re-enabled; styled unauthorized page.
- **Acceptance:** no invented numbers or fake forms on the live site; link preview shows the park name and image.

### L-10 Green baseline (S)
- **Scope:** run backend tests, frontend `build` and `lint`; fix whatever fails. Not run while writing this plan.
- **Acceptance:** all three pass on a clean checkout; results recorded in this file.
- **Do first:** every other ticket needs this as its starting point.
- **Results 2026-11-18 (working tree, not a clean checkout):**
  - Frontend: `npx tsc -b`, `npm run lint` (0 errors, 0 warnings) and `npm run build` pass. The 5 old
    lint errors were fixed in admin-calendar-page, upcoming-special-sessions, use-crud-resource,
    calendar-session-block and app-api. Remaining build warning: the main JS chunk is 630 kB (over 500 kB).
  - Backend tests (`gradlew.bat test`, JDK 21.0.10): test sources did not compile (`PriceOrderServiceTest`
    used the old 9-field `PriceOrderRequest`); test updated to the 11-field record. Now 89 tests,
    83 pass, 6 fail. All 6 are `@MicronautTest` classes (MachineManagementTest, RouteMissTest,
    OpenApiExposedTest, SwaggerControllerTest, SwaggerUiGeneratedTest, SwaggerUiTest) failing at
    start-up with `Could not resolve placeholder ${DB_PASSWORD}`: no DB env vars and no database in
    this environment (no Docker installed). Not a code failure. Open: how tests get a datasource.

---

## P1: should be in for launch

| ID | Ticket | Found | Size |
|---|---|---|---|
| L-11 | Admin view of bookings, orders and payments | Admin has no list of voucher/VIP orders, coupons or payment status; needed for L-01 minimum version | M |
| L-12 | Email verification at registration | Accounts are enabled immediately with any address; confirmations go to unverified addresses | M |
| L-13 | Session handling | Token lives 1 hour with no refresh, so a user can be logged out mid-checkout; the 401 interceptor does a hard redirect to `/login` | M |
| L-14 | Upload hardening | Gallery upload checks the file extension only, not the content; file is written before the DB row | S |
| L-15 | CI | No pipeline; add GitHub Actions for backend tests and frontend build/lint on every push | S |
| L-16 | Frontend tests | No test framework; add Vitest and cover the booking and checkout flows | M |
| L-17 | Logging and monitoring | Console-only log with colour codes; add file or journal-friendly output, health endpoint, uptime check | S |
| L-18 | Mobile, accessibility and performance pass | Check all public pages and the booking flow on a phone, keyboard navigation, image sizes | M |
| L-19 | Project docs | `backend/README.md` is framework boilerplate; write setup, env and operations docs | S |
| L-20 | End-to-end launch rehearsal | Full run on staging: register, book, pay, cancel, voucher gift, reset password, admin day-to-day | M |

## P2: after launch

- L-21 Google reviews as testimonials (investigation already done in `testimonials_report.md`).
- L-22 Wire up `audit_logs` and `notifications`; both tables and repositories exist but nothing writes to them.
- L-23 Admin panel translation; admin strings are hard-coded English.
- L-24 Repo hygiene: `graphify-out/` cache and `database/build/` are committed, root `.gitignore` has one entry,
  `frontend/.pretttierrc` is misspelled so Prettier ignores it, and the top-level `src/test` copies differ
  from the `backend/src/test` versions in all four files.
- L-25 Distributed or persistent rate limiting if the backend ever runs as more than one instance.

---

## Suggested order

1. L-10 baseline.
2. L-03, L-04, L-08 in parallel (independent backend fixes).
3. L-02 email, then L-05 cancellation (needs mail).
4. L-01 payment with L-11 admin view.
5. L-06 and L-09 in parallel (frontend and content).
6. L-07 hosting, with L-15 and L-17.
7. L-12 to L-14, L-16, L-18, L-19.
8. L-20 rehearsal, then launch.

Each ticket runs through the normal pipeline (developer, test-writer, test-runner, code-reviewer, documenter,
final test run) and gets its own design note where it touches more than one file.

## Open questions

1. **Payment at launch:** online payment (which provider?) or pay on site with staff marking orders as paid?
   Vouchers and VIP tickets are the critical case because they create value immediately.
2. **Hosting:** stay on the Pi Zero or move to a VPS? Which domain?
3. **Existing data:** does the Pi database hold anything real that must survive, or can production start from an empty database?
4. **Email:** which sender address and provider (the park's existing mailbox over SMTP, or a mail service)?
5. **Cancellation rules:** until when may a customer cancel, and is a paid booking refunded or turned into a coupon?
6. **Newsletter:** real feature for launch or remove the block?
7. **Legal texts:** who supplies Impressum, Datenschutz and AGB?
8. **Target date:** is there a launch date, for example the start of the season?
