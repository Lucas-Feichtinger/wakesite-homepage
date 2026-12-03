# Launch batch: L-14, L-09 (code part), L-06 (code part)

Date: 2026-12-03. Status: done 2026-12-03 (uncommitted).
Source: `2026-11-10-launch-tickets.md`. No API contract changes, no DB migration.
L-15 (CI) and L-24 (repo hygiene) touch repo-root files no developer owns; held until the owner says who does them.

## WP-1 Backend: L-14 upload hardening (backend-developer)
File: `backend/src/main/java/com/company/media/domain/service/GalleryImageService.java` (+ its test via test-writer).
- Check the file content, not only the extension: read the magic bytes and accept only JPEG (`FF D8 FF`),
  PNG (`89 50 4E 47 0D 0A 1A 0A`), GIF (`GIF87a`/`GIF89a`), WebP (`RIFF....WEBP`). The detected type must match the
  extension family (jpg/jpeg = JPEG). Otherwise 400 "Unsupported image file type." (same message as today).
  Empty file -> 400.
- Store the file with the extension of the detected type, not the user's.
- Order: if the DB save fails after the file was written, delete the written file (try/catch around save, then rethrow).
  Keep the existing 500 on write failure.
- No new dependency (plain byte comparison).
Edge cases: 0-byte file, file shorter than the signature, `.png` that is really a JPEG (reject), uppercase extension.
Tests: each accepted type, each mismatch, empty file, cleanup on save failure (mocked repository throws).

## WP-2 Frontend: L-09 code part + L-06 code part (one frontend-developer, owns the locale files)
L-09:
- `frontend/index.html`: `lang="de"`, title `Wakeground – Wakeboard-Anlage im Burgenland`, meta description,
  `og:title`, `og:description`, `og:type=website`, `og:locale=de_AT`; viewport without `maximum-scale`/`user-scalable=no`.
  No `og:image` until the final domain exists (needs an absolute URL; L-07).
- `/unauthorized`: replace the bare div in `main.tsx` with `pages/error/access-denied-page.tsx`, styled like
  `pages/error/not-found-page.tsx` (heading, short text, link home, link to login). i18n keys under `accessDeniedPage.*`
  in de + en; the old `accessDenied` key may be removed if unused afterwards.
L-06:
- Self-host the 14 Unsplash images (Unsplash licence allows this): download each at the size used today into
  `frontend/src/assets/homepage/` as `.webp` or `.jpg`, import them, remove every `images.unsplash.com` URL.
  Files: `newsletter-cta.tsx`, `park-setup.data.tsx`, `testimonials.tsx`, `use-gallery-images.ts`, `homepage.tsx`.
- Google Maps in `find-us.tsx`: click-to-load. Before the click show a placeholder (same size, `bg-muted`) with a short
  text that Google Maps loads on click and transfers data to Google, a "Load map" button, and an external link
  "Open in Google Maps". Consent is per page view only (no storage). i18n keys under `homepage.findUs.map*`.
- Fonts are already self-hosted (@fontsource): nothing to do.
Acceptance: first load of `/` makes no request to a third-party host (check the built HTML/JS for `unsplash`,
`google.com/maps` before the click, `fonts.googleapis`); de/en keys in parity; build, lint, tests green.
Tests: RTL test for the map placeholder (no iframe until the button is clicked, iframe after) and for the access-denied page.

## Not in this batch (owner decisions)
Newsletter block and "3,200+ riders" text, hard-coded testimonials (Q6 / L-09), legal pages and consent at registration (L-06 content),
`og:image` (L-07 domain).

## Outcome (2026-12-03)
Done: WP-1 (L-14) and WP-2 (L-09/L-06 code parts), 2 fix rounds (review: images to WebP, map focus, tidy-ups; then a documenter edit broke an import).
Checks: backend 148 tests, only the 6 known `.env.test` failures, `GalleryImageServiceTest` 17/17; frontend tsc, lint, 115/115 tests, build OK
(main chunk 587 kB), no `unsplash`/`fonts.googleapis` in `dist`. Review: approved.
Accepted limits: commit-time failure leaves an orphan upload (`shortcut:` comment); no image decoding (polyglots); hero.webp at q=20; no browser check yet.
Open: `nosniff` header on `/uploads/**`, newsletter/testimonials/legal pages/og:image (owner), L-15/L-24 (owner to say who).
