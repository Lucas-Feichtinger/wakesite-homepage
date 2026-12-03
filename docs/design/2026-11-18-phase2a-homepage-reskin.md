# Phase 2a: homepage and footer reskin (Race kit)

Date: 2026-11-18
Status: done 2026-11-18 (reviewed: approve with nits, nits fixed; visual check 360-1280 en/de; tests green)
Parent: `2026-11-10-redesign.md` (sections 1.1b and 2.2), `2026-11-18-phase1-foundation.md` (tokens, contrast rules, components)
Trigger: owner feedback after the phase 1 visual check: the footer, hero text, gallery and "find us"
still show the old look.

## Goal

Every section of the homepage plus the global footer uses the Sunny Lagoon / Race kit tokens and
`components/ui`. **Reskin only:** same sections, order, content, data and behaviour. The structural
homepage proposal in redesign §2.2 (fewer sections, removing the newsletter/testimonials) is a separate,
later decision. Frontend only, no API change.

## Rules (all tasks)

- No raw palette classes: no `sky-*`, `orange-*`, `blue-*`, `amber-*`, `emerald-*`, `slate-*`, `bg-white`,
  `text-white` on light, and no `rounded-xl/2xl/3xl/full/lg` on Race kit surfaces (a small `rounded-full` for a dot or
  an avatar is fine). No `font-mono`: use `font-sans tabular-nums`.
- Use tokens: `bg-background` (sand), `bg-card` (surface), `bg-secondary`/`bg-muted` (sunken), `bg-primary`
  (teal, dark sections) with `text-on-dark` / `text-on-dark-muted`, `border-line` (2 px teal frame),
  `border-dark-border` on dark, `shadow-hard`/`shadow-hard-sm`, `font-display` for headlines.
- Prefer existing components: `Card` (default/dark/flat), `Badge`, `Button`, `SectionHeader`, `StatCard`,
  `Tabs`/`Chip`, `Logo` (on-dark variant on teal).
- Contrast (mandatory, from phase 1): yellow (`accent`) is never text on sand/light; yellow text is
  only allowed on teal/dark; text on yellow is teal; every yellow fill on light has the 2 px teal frame.
- Section rhythm: alternate `bg-background` and `bg-card`/`bg-secondary`, with at most one or two teal
  (dark) sections besides the hero and footer. No hazard stripes or separator lines (decision 1.1b).
- Do not edit `index.css` or `components/ui/*`. If a token or variant is missing, work around it locally
  and report it.
- All visible text stays in i18n; any new strings go into both `de` and `en`.
- Keep layout responsive at 360 / 768 / 1024 / 1280 px with no horizontal overflow; German text is longer.

## Section specs

**Footer (`layout/footer.tsx`)**: `bg-primary`, text `text-on-dark-muted`, headings condensed uppercase
`text-on-dark`, links `text-on-dark-muted` with hover/focus `text-accent` (yellow on teal is fine) plus underline.
Divider `border-dark-border`. Logo in its on-dark variant. Keep the columns.

**Hero (`homepage.tsx`)**: the fallback background and the overlay change from sky to teal
(`bg-primary`, gradient from `primary/90` to transparent). The eyebrow and the title highlight ("SITE.") go
from orange to `text-accent` (yellow on the dark overlay). Body text `text-on-dark` (not sky-100). Scroll hint
in sans, `text-on-dark-muted`. The buttons and stat chips are already Race kit; check their consistency.

**Gallery (`gallery.tsx`)**: square tiles with a 2 px teal frame (`border-2 border-line`), no rounding;
placeholder `bg-muted`. Captions become a condensed uppercase tag (a teal block with sand text, or
a yellow block with teal text, in the bottom-left corner) instead of white text on a black gradient. Keep the hover zoom only
under `motion-safe:`. Section background via tokens.

**Find us (`find-us.tsx`)**: the address box becomes `Card`; the map container is square with a 2 px teal frame and
`shadow-hard` (the map's inner UI stays as is); the travel-time cards are square, framed, with times in
`font-display` `tabular-nums`; `font-mono` removed; the "open in maps" link is a teal text link with a clear focus state.

**Introduction (`introduction.tsx`)**: the four pastel stat tiles (blue/orange/green tints) become uniform
Race kit tiles (`StatCard` or `Card` on surface, optionally one `dark` variant as an accent).

**Park setup (`park-setup.tsx`, `park-setup.data.tsx`)**: the level badges use `Badge` (keep the level
distinction, e.g. accent / neutral / dark, not pastel palette colours); the "Learn your way" level switcher
(a rounded pill) becomes `Tabs` or `Chip`s; `bg-white` cards become `Card`.

**Prices (`prices/*`), news and events (`news-events/*`), newsletter (`newsletter-cta.tsx`),
testimonials (`testimonials.tsx`)**: same rules. Prices and news need the backend for data; restyle from the code
and keep the loading, empty and error states (currently a red "Network Error" text) in Race kit (`EmptyState`
or a muted message, not raw red text).

## Tasks

| # | Who | Files (exclusive) |
|---|---|---|
| A | frontend-developer | `layout/footer.tsx`, `pages/homepage/homepage.tsx`, `components/gallery.tsx`, `components/find-us.tsx` |
| B | frontend-developer | `components/introduction.tsx`, `components/park-setup*.tsx`, `components/newsletter-cta.tsx`, `components/testimonials.tsx`, `pages/homepage/prices/*`, `pages/homepage/news-events/*` |

Both may add i18n keys; to avoid conflicts, A adds keys only under `footer.*` / `homepage.hero.*` /
`homepage.gallery.*` / `homepage.findUs.*` and B only under its own sections (check the actual key prefixes).

## Test plan

- `tsc -b`, lint, `npm test`, build; i18n key parity.
- Grep acceptance: no hits for the forbidden classes listed above in the touched files.
- Orchestrator visual check at 360 / 768 / 1024 / 1280 px in en and de (homepage, plus the footer on login).
- Prices and news with data only once the backend runs locally.

## Notes from implementation and review

- The hero eyebrow is sand text (`text-on-dark`) with the yellow marker instead of `text-accent`: a deliberate deviation, calmer and equally on-brand.
- The advanced-level badge is dark via className overrides on `Badge` (no `dark` variant yet; see the backlog).
- Review: approve with nits; the fix round covers safe-centred tabs, live-region text for loading, newsletter i18n + a11y,
  the hero band as classes, the error icon, translated fallbacks, and small spacing/typography nits.
