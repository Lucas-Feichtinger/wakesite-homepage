# Frontend test framework: Vitest + React Testing Library

Date: 2026-11-18
Status: done 2026-11-18, 42 tests green (answers Q6 of `2026-11-10-redesign.md` / `2026-11-18-phase1-foundation.md`)

## Goal

`npm test` in `frontend/` runs component tests headlessly, so test-writer can cover UI code
(first: the interactive phase 1 components Tabs, Sheet, Toast, Chip).

## Setup (frontend-developer)

- devDependencies: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`,
  `@testing-library/user-event`, `@testing-library/jest-dom`. Versions compatible with Vite 8 / React 19.
- Config: `test` block in `vite.config.ts` (or a separate `vitest.config.ts` merging it), with
  `environment: "jsdom"`, `setupFiles: ["./src/test/setup.ts"]`, `css: false` unless needed,
  `include: ["src/**/*.test.{ts,tsx}"]`. Path alias behaviour must match the app (`tsconfigPaths`).
- `src/test/setup.ts`: `@testing-library/jest-dom/vitest`, `cleanup` after each test, `matchMedia`
  stub (framer-motion / reduced-motion checks), and any other jsdom gaps the components need.
- Optional helper `src/test/render.tsx`: render with i18next (real `de`/`en` resources or a test
  instance returning keys) and a `MemoryRouter`, so page tests later need no boilerplate.
- Scripts: `"test": "vitest run"`, `"test:watch": "vitest"`.
- TypeScript: test files type-check under `tsc -b` (add `vitest/globals` types only if globals are
  enabled; prefer explicit imports from `vitest`). `npm run build` must not bundle test files.
- ESLint: test files are linted without new errors.
- One smoke test (e.g. `components/ui/button.test.tsx`) proving the setup works.
- Short "Tests" section in `frontend/README.md`.

## Tests (test-writer, after setup)

- `tabs.test.tsx`: roles (`tablist`/`tab`/`tabpanel`), `aria-selected`, arrow/Home/End roving focus.
- `sheet.test.tsx`: opens/closes, Esc closes, focus trapped and restored, `role="dialog"`.
- `toast.test.tsx`: provider + hook shows a message in `role="status"`, auto-dismiss with fake timers.
- `chip.test.tsx`: `aria-pressed` toggles, click handler.
- Test behaviour through roles/labels, not class names.

## Acceptance

`npm test`, `npm run lint` (no new errors beyond the 5 pre-existing), `npm run build` all pass.
No production source files change except where a component is genuinely broken (report, don't patch silently).
