# Phase 2b: booking calendar (Race kit + layout fixes)

Date: 2026-11-18
Status: final round in progress 2026-12-03 (see the last section)
Parent: `2026-11-10-redesign.md` §2.3, tokens/rules in `2026-11-18-phase1-foundation.md`, reskin rules in
`2026-11-18-phase2a-homepage-reskin.md` ("Rules (all tasks)" apply here too).

## Goal

`/booking-calendar` (calendar and lift-rental modes) in the Sunny Lagoon / Race kit look, with the desktop
grid fixed, keyboard-bookable sessions and a visible error state. Booking behaviour, routes, query params
(`?mode=rental`, `?type=`), the data hook's API calls and the session-type filter stay unchanged. Frontend only, no API change.

## Found problems (to fix)

1. **Desktop grid misalignment / Sunday hidden:** `calendar-header.tsx` (grid `90px repeat(7,minmax(140px,1fr))`,
   outside the scroll area, clipped by the section's `overflow-hidden`) and `calendar-grid.tsx` (separate grid inside
   `overflow-x-auto` with `min-w-275`) have different widths. With the 300 px side panel at 1280 px, the
   columns drift and Sunday is only reachable by scrolling the body.
2. **Session blocks not keyboard-operable:** `calendar-session-block.tsx` is a `div role="button" tabIndex=0`
   without a key handler; Enter/Space do nothing.
3. **No error state:** `use-calendar-data.ts` `load()` has `try/finally` without `catch`. A failed request leaves an
   empty grid (and an unhandled rejection).
4. Old look throughout: the blue gradient banner with a blue shadow, `text-orange-300`, `text-sky-200`, `bg-white`,
   `rounded-*`, `font-mono`, green/amber/red/gray status colours, pills.

## Layout

- **Side panel ("quick access") placement:** next to the calendar only from `xl` (≥1280 px, panel `w-75`);
  below `xl` it stays above the calendar (as on mobile today). This gives the grid the full width at `lg`.
- **One grid template** shared by the header and the body: e.g. `const GRID_COLS = "64px repeat(7, minmax(0, 1fr))"`,
  defined once and used by both. The header row and the body are in the **same** container, so the columns
  always align; the header is `sticky top-0` inside the scrollable body if the body scrolls vertically.
  No min-width / horizontal scroll at `lg`+. The 7 columns must fit: at 1024 px ≈ 125 px per day, at 1280 px with the panel ≈ 120 px.
- The desktop week grid applies from `lg`; below `lg`, keep today's phone behaviour (day strip + single-day time grid).
  (A list view per day, as floated in the redesign §2.3, is NOT part of this task.)
- Keep `lg:h-dvh` full-height behaviour; the rows still stretch to fill the height.

## Visual spec (Race kit)

- **Banner:** solid `bg-primary` with `on-dark` scope, no gradient or blue shadow. Eyebrow `section-eyebrow` in
  `text-on-dark` (yellow marker), title `text-on-dark` with the highlight word `text-accent`, description `text-on-dark-muted`.
  Somewhat more compact on phones.
- **Calendar section:** square `bg-card`, `border-2 border-line`, `shadow-hard` (no rounding, no `bg-white`).
- **Toolbar:** the mode switch (calendar / lift rental) becomes two `Chip`s (`aria-pressed`) or an equivalent
  square segmented control. The filter `<select>` uses the form input styles (`INPUT_CLASSES` or similar), square.
  Prev/next are square framed icon buttons, min 44×44 px, visible disabled state. The range label is in a square framed box
  in condensed bold `tabular-nums`. Keep the 360 px behaviour from the last fix (the label wraps below `sm`, the arrows never shrink).
- **Day header (desktop):** condensed uppercase weekday, date in `font-display tabular-nums`. Today: a small yellow tag
  (`Badge variant="accent"`, teal text, framed) instead of the 9 px text.
- **Day strip (phone):** square chips, min 44 px tall; active = `bg-primary text-primary-foreground`; today marked by
  the yellow tag or marker; real `<button>` with `aria-pressed` (or a tablist with `aria-selected`).
- **Time column:** `font-sans tabular-nums`, `text-muted-foreground`; grid lines `border-border`.
- **Session block** (all states use the status tokens from `index.css`):
  - available → `status-free`, partial → `status-few`, full → `status-full`, private/past → `status-full` + reduced
    opacity (keep the private/past label texts). Block: square, `bg-status-*-bg`, a 4 px left border in `status-*-dot`,
    teal text. Status + count as `Badge variant="status"` (or equivalent) with the existing i18n labels.
  - Show `priceAdult` in the block when it has room (it's in the data already; hide on very short blocks).
  - Bookable blocks: a real `<button type="button">` (or `Link`), focus ring, hover = `shadow-hard-sm`
    (motion only under `motion-safe:`). Non-bookable: `disabled` / `aria-disabled`, no hover, `cursor-not-allowed`.
  - Accessible name includes the title, time, and status (e.g. `aria-label` composed via i18n).
- **Loading:** `Skeleton` blocks in the grid area instead of plain text (keep the `sessionsLoading` text as `sr-only` in `role="status"`).
- **Error:** `EmptyState` with an `AlertTriangle` icon, a translated title, and a "try again" button that refetches
  (add a `catch` that sets `error`, plus a `reload` function in the hook). Keep the API calls themselves unchanged.
- **Lift-rental picker:** month header and arrows like the toolbar; day cells square and framed, with available/limited/full
  via the status tokens (bg + text), the selected day `bg-primary text-primary-foreground`, today marked; legend dots in
  the `status-*-dot` colours (`rounded-full` allowed for dots). Days are buttons with `aria-pressed`/`aria-label`.
- **Quick-access panel:** heading condensed uppercase; items are framed square cards (`border-2 border-line bg-card`)
  with a hover `shadow-hard-sm`; price in `font-display tabular-nums`; focus ring.

## Tasks

| # | Who | Files (exclusive) |
|---|---|---|
| A | frontend-developer | `booking-calendar-page.tsx`, `use-calendar-data.ts`, `components/calendar-toolbar.tsx`, `calendar-header.tsx`, `calendar-grid.tsx`, `calendar-session-block.tsx`; i18n keys under `booking.calendar.*` except the rental/quick-access keys |
| B | frontend-developer | `components/lift-rental-picker.tsx`, `components/direct-tickets-panel.tsx`; i18n keys only under `booking.calendar.rental*` / `booking.calendar.quickAccess*` (check the real prefixes) |
| C | test-writer (after A/B) | `calendar-session-block.test.tsx` (status mapping, bookable vs not, Enter/Space/click navigate, disabled states), `calendar-toolbar.test.tsx` (mode chips, prev/next disabled, labels), and the hook's error/retry if testable with a mocked API |

## Test plan

- tsc, lint, `npm test`, build; i18n parity; grep: no forbidden classes (phase 2a list + `green-|red-|gray-|amber-`) in the calendar folder.
- Orchestrator visual check with **mocked API data** (CDP request interception: sessions in all states, the quick-access
  prices) at 360 / 768 / 1024 / 1280 px, en + de: header/body alignment, all 7 days visible at `lg`+,
  and the empty, loading and error states.

## Final round (2026-12-03): cancelled/completed sessions + phone icon overlap
Frontend only, no API or DB change. The backend already rejects bookings for non-`ACTIVE` sessions (`BookingService`),
and `findBetween` still returns cancelled sessions, so the calendar has to show them correctly.

1. `calendar/components/calendar-session-block.tsx`: `getStatus` also takes `session.status`.
   Order: `CANCELLED` -> new status `cancelled`; `!isPublic` -> `private`; `COMPLETED` or past -> `past`;
   `FULL` (backend) or `bookedCount >= capacity` -> `full`; then partial/available as today.
   `cancelled` is not bookable, label-only like private/past (icon `Ban`, label `booking.calendar.statusCancelled`
   = "Cancelled"/"Abgesagt"), block style like `past`, title `line-through`.
2. `calendar/components/lift-rental-picker.tsx`: below `sm` the LIMITED/FULL corner icons overlap the day number in ~34 px cells.
   Option B: below `sm` show a small dot (`size-1.5 rounded-full`, `bg-status-few-dot` / `bg-status-full-dot`) centred under
   the number, above the today bar; the corner icons only from `sm`. Legend matches: dot below `sm`, icon from `sm`.
Tests: session block maps CANCELLED/COMPLETED/FULL correctly and is disabled for them; picker renders the dot/icon classes.
