# Phase 2c: checkout + account reskin

Date: 2026-12-03. Status: done 2026-12-03 (uncommitted), see Outcome. Source: `2026-11-10-redesign.md` §2.4, owner pick "A" (2026-12-03).
Frontend only. **No API change, no DB change, no behaviour change.**

## Goal
The checkout flows (`/book/:sessionId`, `/booking-calendar/rental`, `/book/voucher`, `/book/prio/:priceId`) and
`/account` use the Race kit tokens and `components/ui`, like the homepage (2a) and the calendar (2b).
Phone first: the sticky submit bar and the price breakdown get the most attention. Account: bookings and coupons as
cards, upcoming first.

## Rules (all work packages), same as phase 2a/2b
- No raw palette classes: no `gray-*`, `slate-*`, `zinc-*`, `neutral-*`, `sky-*`, `blue-*`, `indigo-*`, `orange-*`,
  `amber-*`, `green-*`, `emerald-*`, `red-*`, `bg-white`, `text-white` on light, no `bg-white/95`-style glass.
  No `rounded-md/lg/xl/2xl/3xl` on surfaces (a `rounded-full` dot or avatar is fine). No `font-mono`: use
  `font-sans tabular-nums`. No soft/coloured shadows (`shadow-sm/md/lg/xl`, `shadow-[...rgba...]`): use `shadow-hard` / `shadow-hard-sm`.
- Tokens: `bg-background`, `bg-card`, `bg-secondary`/`bg-muted`, `bg-primary` + `text-on-dark`/`text-on-dark-muted`,
  `border-line` (2 px frame), `font-display` for headings and amounts, status tokens (`status-free/few/full-*`) for
  success/warning/error states, `text-destructive` / `bg-destructive` where an error colour is needed.
- Prefer `components/ui`: `Card`, `Badge`, `Button`, `SectionHeader`, `FormField` + `INPUT_CLASSES`, `Chip`, `Skeleton`,
  `EmptyState`. Don't edit `index.css` or `components/ui/*`; work around a missing variant locally and report it.
- Contrast: yellow (`accent`) is never text on light; text on yellow is teal; every yellow fill on light has the 2 px frame.
- Accessibility: keep or improve labels, `aria-*`, focus rings (`focus-ring`), 44 px touch targets for buttons and
  steppers on phones, error messages linked to fields (`aria-describedby`), `role="alert"` for submit errors.
- **No new i18n keys** and no copy changes (three developers work in parallel; locale files are not owned by anyone
  in this phase). If a text is really missing, report it instead.
- Don't change props/exports of shared components in a breaking way: WP-2 consumes WP-1's components in parallel.

## Work packages (parallel, disjoint files)

### WP-1 Shared checkout components (frontend-developer A)
Owns `frontend/src/pages/booking/components/*` (not `calendar/`).
- `checkout-hero.tsx`: solid `bg-primary` band (on-dark scope), step eyebrow, title `font-display`, compact on phones.
- `sticky-submit-bar.tsx` (phone only, `lg:hidden`): solid `bg-card`, `border-t-2 border-line`, no blur/glass, no
  coloured shadow; total label `font-sans` uppercase small, amount `font-display tabular-nums`; submit is the `Button`
  (accent/primary variant, square, full height ≥ 48 px); keep `env(safe-area-inset-bottom)` padding; the page content
  must never be hidden behind it (pages already add bottom padding: keep it in sync with the bar height).
- `price-breakdown-card.tsx`, `price-row.tsx`, `booking-price-preview.tsx`, `top-summary-card.tsx`: framed `Card`s;
  rows label left / amount right `tabular-nums`; discounts in the status-free colour with a minus sign; total row
  separated by a 2 px line, amount `font-display`. On desktop the breakdown is the sticky side column (keep the current
  grid); on phones it stays readable at 360 px (no horizontal overflow, long product names wrap).
- `coupon-code-field.tsx`: `INPUT_CLASSES`, square; applied state as a `Badge`; error text linked via `aria-describedby`.
- `ticket-type-card.tsx`, `equipment-pool-card.tsx`, `gear-list-row.tsx`, `lift-preference-card.tsx`,
  `payment-method-picker.tsx`, `board-icon.tsx`: selectable options as square framed cards/`Chip`s with a clear
  selected state (`bg-secondary` + 2 px frame, or teal fill with on-dark text), `aria-pressed`/radio semantics kept,
  steppers min 44×44 px.
- `booking-confirmation.tsx`, `auth-required-card.tsx`, `description-block.tsx`, `section-title.tsx`,
  `session-image-placeholder.tsx`: Race kit look (`Card`, `SectionHeader`-style title), confirmation with a status-free accent.

### WP-2 Checkout pages (frontend-developer B)
Owns `frontend/src/pages/booking/booking-details/**`, `lift-rental/**`, `direct/**`.
- Page shells: `bg-background`, `Container`, consistent vertical rhythm, bottom padding matching the sticky bar.
- `lift-rental/components/rental-time-picker.tsx`: hour slots as square framed buttons using the status tokens
  (free / few / full like the calendar), min 44 px, selected range clearly marked, disabled state visible.
- `direct/*` (voucher + priority): `coupon-value-picker`, `vip-ticket-type-picker`, `vip-upsell-banner` (a dark
  `bg-primary` card is fine), `gift-recipient-form` (`FormField` + `INPUT_CLASSES`), `booking-disclaimers`,
  `price-load-guard` (use `Skeleton` while loading, an error `Card` with retry text as today).
- `booking-details/components/booking-info-card.tsx`: framed `Card`.

### WP-3 Account (frontend-developer C)
Owns `frontend/src/pages/account/**` (keep `booking-history.test.tsx` passing; the cancellation behaviour from L-05
and its focus handling must stay exactly as is).
- `account-page.tsx`: Race kit page header (teal band like the checkout hero or a `SectionHeader`), sections as framed
  `Card`s; on desktop a two-column layout is fine (profile/password/language left, bookings/coupons right) if it fits.
- `booking-history.tsx`: each booking as a card: date block (`font-display`), title, time, party size, status `Badge`
  (confirmed / cancelled; reuse `Badge` statuses), cancellation area unchanged in behaviour. **Upcoming first**
  (ascending by start time), then past (descending), as two groups with small headings; product orders (no
  `startTime`) go with the upcoming group at the end. Empty state via `EmptyState`.
- `coupons-section.tsx`: coupons as cards: code in `font-display tabular-nums` with a copy button if one exists today
  (no new feature otherwise), remaining value, status `Badge` (active / exhausted).
- `profile-section.tsx`, `password-section.tsx`, `language-section.tsx`, `section-status.tsx`: `FormField` +
  `INPUT_CLASSES`, `Button`, status messages with status tokens.

## Acceptance
- Grep: none of the forbidden classes above in the touched folders
  (`grep -rnE "(gray|slate|zinc|neutral|sky|blue|indigo|orange|amber|green|emerald|red)-[0-9]|bg-white|rounded-(md|lg|xl|2xl|3xl)|font-mono|shadow-(sm|md|lg|xl)\b|shadow-\[" `).
- `npx tsc -b`, `npm run lint`, `npm test -- --run`, `npm run build` green; no new i18n keys (parity unchanged).
- No behaviour change: same requests, same validation, same navigation; existing tests pass without changing their assertions
  except where a test checked a class name.
- Orchestrator visual check with mocked API data (`docs/visual-check/mockshot.mjs`) at 360 / 768 / 1280 px, de + en,
  for: booking details (logged in), lift rental, voucher, priority, account with upcoming/past/cancelled bookings.

## Test plan
test-writer after the three WPs: account sort order (upcoming ascending, past descending, product orders), sticky bar
renders total and submit button, rental time picker slot states (free / few / full / selected) and keyboard access.

## Out of scope
Auth pages (phase 2 option B), admin (phase 3), copy/content changes, a step indicator or other structural changes,
mounting `ToastProvider`.

## Outcome (2026-12-03)
Three developers in parallel (WP-1/2/3), then one i18n follow-up (4 keys: coupon "active", two empty-state titles,
coupon remove label). Tests +12 (account grouping/order, sticky bar, rental time picker).
Review: changes requested (gift switch without name and 24 px target; stepper names; double bottom padding; dead
`SectionSpinner`; fixed coupon error id; skeletons silent) -> fixed in round 1 (+4 keys for stepper labels).
**First real visual check** (`docs/visual-check/checkoutshot.mjs`, mocked API + logged-in user) at 320/360/1280 px:
round 1 fixed account overflow (31 px), header email breaking, badges squeezing titles, "VORSCHA/U" badge, padding gap;
round 2 fixed mid-word breaks in stepper rows (stepper now wraps under the name on phones).
Accepted: on phones the price card's own submit button and the sticky bar both show "confirm booking" (pre-existing);
stepper rows are taller on phones; `pl-[4.25rem]` badge indent in booking cards is tied to the date block width.
