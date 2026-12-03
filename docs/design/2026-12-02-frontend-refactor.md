# Frontend refactor and bug sweep (2026-12-02)

## Goal
Simplify the frontend, remove duplication and dead code, and fix the real bugs found by a full audit.
Frontend only: no backend or API contract changes. Behaviour stays the same except for the bug fixes listed.

Baseline (before): build OK (main chunk 642 kB, over the 500 kB warning), lint clean, 86/86 tests.
Pre-refactor snapshot: `git stash create` -> b6c2ab0 (tracked files). Untracked files backed up in the session scratchpad.

## Work packages (disjoint files, phase 1 runs in parallel)

### WP-A: API and auth core
Files: `utils/app-api.ts`, `utils/error-message.ts`, `pages/authentication/auth-context.tsx`,
`router/route-auth-provider.tsx`, `pages/authentication/login-page.tsx`, all `*-api.ts(x)` and `auth-service.ts`.
- F1: a 401 from `/login` must not hard-redirect; the login page shows the invalid-credentials error.
  Other 401s still clear the auth and go to /login.
- F2: `JSON.parse` of `localStorage.auth` in auth-context wrapped in try/catch (corrupt value means logged out).
- F3: `RouteAuthProvider` passes `state={{ from: location }}` so login redirects back.
- F4: `getErrorMessage` no longer falls back to `error.message` for axios errors (shows the i18n fallback).
- F5: one `request<T>()` helper in `app-api.ts` replaces the ~40 identical try/catch wrappers. Same thrown errors and messages as before.

### WP-B: Calendar
Files: `admin-dashboard/calendar/use-admin-calendar.ts`, `admin-dashboard/calendar/session-detail-panel.tsx`,
`booking/calendar/use-calendar-data.ts`, new `booking/calendar/session-layout.ts` (+ test).
- F11: extract the duplicated lane/position layout into a pure function used by both hooks.
- F12: session-detail-panel uses `util-functions` date helpers, `Admin*Field` components and `AdminSidePanel` (gets role=dialog, Escape, aria-label).

### WP-C: Booking checkout
Files: `booking-details-page.tsx`, `priority-booking-page.tsx`, `voucher-booking-page.tsx`, `lift-rental-details-page.tsx`,
`booking-price-preview.tsx`, `use-equipment-pool.ts`, `direct/use-price-lookup.ts`, `direct/use-voucher-vip-prices.ts`,
`booking-dto.ts`, `direct-tickets-panel.tsx`.
- F10: remove the dead `ticketAmount`/`orderTotal` request fields and the state that only feeds them.
- F13: `useEquipmentPool` returns the `EquipmentPoolProps` object, so pages pass it straight through.
- F14: one `usePriceCatalog()` replaces the two price hooks.
- F15: load errors show an error (no "not found", no €0 base price); submit is disabled.
- F16: inner `<main>` becomes `<div>` (Layout already renders `<main>`).
- F9: lift-preference card. **Open question**, see below.

### WP-D: Account, header and language
Files: `account/account-page.tsx` (+ new section files), `layout/header.tsx`, `layout/language-selector.tsx` (delete), new `utils/use-change-language.ts`.
- F6: one `useChangeLanguage()` hook; account select bound to `i18n.resolvedLanguage`; delete the unused selector.
- F7: split account-page into sections, with error handling for failed loads (no empty submittable profile form).
- F8: VIP price looked up by `code === "VIP_TICKET"`.
- F17: fix the `isBooking` path check in the header.

### WP-E: Housekeeping
Files: `package.json`, `package-lock.json`, `main.tsx`, `admin-dashboard/admin-coming-soon.tsx`.
- F18: remove `leaflet`, `react-leaflet`, `@types/leaflet`, `i18next-http-backend`, `autoprefixer`; delete admin-coming-soon.
- F19: lazy-load the admin route subtree; translate the hard-coded "Access denied".

### Phase 2 (after phase 1): WP-F, date locale
- F20: one `dateLocale(lang)` helper used everywhere (7 copies, `news-events.tsx` hard-codes de-AT, some places use the browser locale).

## Not doing
German translations for the admin area, a generic admin CRUD page, the `err instanceof Error` cleanup outside touched files,
replacing framer-motion/react-router-hash-link, renaming booking-api.tsx, the styleguide pages.

## Open questions (user)
1. F9: the lift-preference card is shown in session and priority booking, but the choice is never sent to the backend. Hide it there, or add a backend field?
2. Currency: `€${value}` shows no decimals and can show float noise. Switch to `Intl.NumberFormat` (for example "€ 12,50" in de-AT)? This changes how prices look.

## Test plan
Existing 86 tests stay green. New unit tests: `request()` helper, `getErrorMessage`, `session-layout` pure function,
401 interceptor (login vs other URLs), auth-context with corrupt localStorage, `usePriceCatalog`.
Final: build, lint, tests; bundle size compared to baseline.

## Outcome (2026-12-02)
Done: WP-A to WP-E and F20, plus the review fixes (session panel key, AdminSidePanel dialog/Escape/backdrop/focus, login 401 message, admin Suspense inside AdminLayout).
Checks: build, lint and tests pass (15 files / 107 tests, was 8 / 86). Main JS chunk 642 -> 578 kB. Code review: approved after 2 fix rounds.
Tracked files: 44 changed, +613 / -1620 (new section/helper/test files come on top).
Still open: F9 (lift preference card). Currency: done (user approved), `formatEuroAmount` is locale-aware; homepage parses the backend's German "48,00 €" strings and reformats them. Not done: booking routes lazy-loading,
admin locale in admin-session-block / use-admin-calendar, Escape in ConfirmDialog also closes the side panel.
