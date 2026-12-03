# Phase 1: design foundation (Sunny Lagoon, Race kit) on the real site

Date: 2026-11-18
Status: done 2026-11-18 (code-reviewed, approved after 2 fix rounds; visual check done 2026-11-18, see end)
Parent: `2026-11-10-redesign.md` sections 1.1b (decision), 1.1a (Race kit rules), 1.2 to 1.4
Reference implementation: `frontend/src/pages/styleguide/` (palettes.ts tokens, styleguide.css Race kit section)

## Goal

Replace the old look (light blue, orange, Nunito, rounded) with Sunny Lagoon / Race kit in the
global tokens and the shared UI components, so every page that uses tokens and `components/ui`
switches at once. Pages themselves are rebuilt in phase 2; page-level hard-coded classes
(`rounded-full`, `orange-*`, `slate-*`) are only touched here where they would break contrast.
The admin area keeps a neutral look (phase 3) and is shielded from the Race kit by a scope.

Frontend only. No backend or API change.

## Token contract (index.css)

Existing semantic names are kept and remapped, so current utilities (`bg-primary`, `text-accent`,
`border-border` ...) keep working. Values come from the styleguide's derived tokens for palette
Sunny Lagoon (`palettes.ts` `deriveTokens`): copy the computed hex values, do not hand-pick.

| Token (`--x`, Tailwind `*-x`) | Value |
|---|---|
| background | Sand `#F4EFE6` |
| foreground | Lagoon teal `#0F3D44` |
| card / popover | styleguide `surface` |
| card-foreground / popover-foreground | teal |
| primary | teal `#0F3D44` |
| primary-foreground | sand |
| secondary, muted | styleguide `sunken` |
| secondary-foreground | teal |
| muted-foreground | styleguide `muted` |
| accent | Sunshine yellow `#FFC23D` |
| accent-foreground | teal (never white: white on yellow is 1.61) |
| border | styleguide `border` |
| line (new) | teal, the 2 px Race kit frame colour |
| on-dark, on-dark-muted, dark-raised, dark-border (new) | styleguide values of the same name |
| destructive / destructive-foreground | keep red, check >= 4.5 on sand and with white text; adjust if not |
| ring | teal |
| status-free/few/full (new, `-bg`, `-fg`, `-dot`) | from `palettes.ts` statusColours (+ cancelled if defined there) |
| radius | 0 (Race kit is square) |
| shadow-hard (new, Tailwind `shadow-hard`) | `4px 4px 0 var(--line)`; `shadow-hard-sm` 3 px |
| font-display | "Barlow Condensed" (800 italic uppercase for headlines) |
| font-sans | "Barlow" |
| font-mono | removed as a separate font: points to Barlow; numbers use `tabular-nums` |

- Remove the Google Fonts `@import`; fonts are self-hosted via `@fontsource/barlow` and
  `@fontsource/barlow-condensed` (already installed), imported once in `main.tsx` or `index.css`.
  Weights: Barlow 400/500/600/700, Barlow Condensed 700 and 800-italic.
- Remove the `.dark` block, `@custom-variant dark` and the `dark:` classes in `language-selector.tsx`.
- Remove `@emotion/react` and `@emotion/styled` (no imports in `src`).
- `@layer components` classes (`section-eyebrow`, `section-heading*`, `hero-heading`, `logo-heading`,
  `badge`, `surface-card`, `form-input`, `form-label`, `card-shadow`) are restyled to Race kit so
  pages using them change too. Keep the class names (phase 2 removes them page by page).

## Contrast rules (mandatory)

- Yellow is never text on sand/light (1.41). `text-accent` on light backgrounds becomes teal
  (or teal text with a yellow block/marker). Yellow text is allowed only on teal/dark (7.36).
- Every yellow fill on a light background has the 2 px teal frame.
- Text on yellow is teal. All `bg-accent ... text-white` usages change to teal text.
- Known spots: `button.tsx`, `logo.tsx`, `index.css` `.section-eyebrow`, `booking-calendar-page.tsx:94`,
  `auth-required-card.tsx:22`, `price-breakdown-card.tsx:61,89,148`, `sticky-submit-bar.tsx:28,36`,
  `top-summary-card.tsx:19`, `vip-upsell-banner.tsx:31`, `lift-rental-details-page.tsx:225`,
  `park-setup.tsx:126`. Check each one's background before deciding.

## Admin shield

Add a `.back-office` scope in `index.css` that resets the tokens to a neutral look (Instrument
Sans, white/slate surfaces, normal radius, no hard shadow, teal as the admin accent for now) and
put `className="back-office ..."` on the root of `admin-layout.tsx`. Admin pages must look like
today or calmer, never Race kit. Phase 3 designs the real admin look.

## Components (`frontend/src/components/ui/`)

Existing, restyled (keep props backwards compatible; add variants, do not remove used ones without
updating the callers):

- **Button:** Race kit: skewed parallelogram (text counter-skewed), uppercase Barlow Condensed,
  2 px teal frame, hard shadow that collapses on press (motion only with
  `prefers-reduced-motion: no-preference`). Variants: `accent` (yellow, primary CTA), `primary`
  (teal fill, sand text), `outline` (transparent, teal frame), `ghost` (on dark: sand frame/text).
  `rounded` prop becomes a no-op (keep it accepted for now). Sizes `sm`/`md`/`lg`; min height 44 px.
- **Card:** square, 2 px teal frame, chamfered top-right corner with the diagonal edge line, hard
  shadow. Variants `default`, `dark` (teal fill, on-dark text), `flat` (no shadow).
- **Badge:** square tag, uppercase condensed, 2 px frame. Variants `accent`, `neutral`, `status`
  (`free`/`few`/`full`/`cancelled`).
- **SectionHeader:** eyebrow with the skewed yellow marker, display headline; optional `highlight`
  (ReactNode) rendered as the skewed yellow block with teal text.
- **FormField / INPUT_CLASSES / formLabelClassName:** square inputs with 2 px teal line, surface
  fill, clear focus ring, error state, labels in condensed uppercase.
- **StatCard, Container, Logo:** to the new tokens; Logo uses teal on light / sand+yellow on dark.

New (only what phase 2 needs first; each a small file, exported from `index.ts`):

- **Chip** (toggle/filter, `aria-pressed`), **Tabs** (roving focus, `role="tablist"`),
  **Skeleton**, **EmptyState** (icon, title, text, optional action), **Toast** (provider + hook,
  `role="status"`, auto-dismiss), **Sheet** (bottom sheet on phone, side panel on desktop, focus
  trap, Esc to close, framer-motion with reduced-motion respect).

## Styleguide

After the components exist, `/styleguide` gets a "Components" section that renders the real
`components/ui` parts (all variants and states), so the reference is the real code.

## Tasks

| # | Who | Files (exclusive) | Depends on |
|---|---|---|---|
| A | frontend-developer | `index.css`, `main.tsx` (font imports only), `package.json` (emotion removal), existing files in `components/ui/`, `layout/language-selector.tsx`, `admin-layout.tsx` (scope class only), the contrast spots listed above | - |
| B | frontend-developer | new files in `components/ui/` (chip, tabs, skeleton, empty-state, toast, sheet) | token contract above (not A's code) |
| C | frontend-developer | `pages/styleguide/` components section, `components/ui/index.ts` exports for B | A, B |

## Edge cases

- German strings are longer: buttons and badges must wrap or shrink, not overflow, at 360 px.
- Skewed buttons: hit area and focus outline must cover the visible shape.
- Pages with hard-coded `orange-*`/`rounded-*` will look mixed until phase 2. Accepted; not deployed.
- Admin must not regress (scope).

## Test plan

- `tsc -b`, `npm run lint`, `npm run build` pass.
- Visual check by the orchestrator in the browser at 360 / 768 / 1280 px: homepage, booking
  calendar, a checkout page, login, admin overview, `/styleguide`.
- Contrast: every yellow/teal pairing per the rules above; grep for `text-white` next to `bg-accent`.
- Component unit tests once a frontend test framework exists (open question Q6).

## Open questions

- Q6 (from the redesign doc): add Vitest + Testing Library now so B's interactive components
  (Tabs, Sheet, Toast) get tests?

## Visual check (2026-11-18)

Headless Chrome over CDP, true viewports 360 / 768 / 1024 / 1280 px, en + de (backend not running, so
data sections show "Network Error"). Pages: homepage, booking calendar, lift rental, login, register,
forgot password, voucher, `/styleguide`, 404. `/admin` redirects to login without a backend: not checked.

Fixed in this round (frontend-developer, reviewed):
- Header overflowed at 768-830 px (scrollWidth 826 at 768): the desktop nav now starts at `lg`.
- Login/register at 360 px had no side padding (fields touching the screen edges, the button shadow clipped): `px-5 py-8`.
- Calendar toolbar at 360 px pushed the next-week button out of view: the label wraps below `sm`, the arrows `shrink-0`.
- Review follow-ups: aria-labels for the menu toggle and the week arrows, `aria-expanded`, i18n for "Admin Panel",
  an accessible name for the loading button.

For phase 2 (not phase 1 regressions):
- Booking calendar desktop: the week grid is ~935 px inside a wider page, Sunday is only reachable by
  horizontal scroll, and the body column lines don't align with the day-header columns
  (`calendar-header.tsx` uses `90px + repeat(7, minmax(140px,1fr))`; check `calendar-grid.tsx`).
  Recheck with the backend running (the side panel may fill the right side).
- Old look still on the pages: the orange hero "SITE." and eyebrow, the pastel stat cards, the navy footer with
  bright blue text, the rounded calendar card and toggles, the navy calendar banner, the demo credentials box (L-03).
- At 1024 px the German desktop header is tight; the logged-in state (name + dropdown) is not yet checked.
