# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## Design system

The design foundation is documented in `docs/design/2026-11-18-phase1-foundation.md` (Sunny Lagoon palette, Race kit style).

- **Tokens:** `src/index.css`. `:root` is the token contract; the file header explains the structure. Use token-based Tailwind classes (`bg-card`, `text-foreground`, `border-line`), not raw hex values.
- **Components:** `src/components/ui/` (Button, Card, Badge, Chip, Tabs, Toast, Sheet, FormField, ...), re-exported from `index.ts`. Props are documented with TSDoc.
- **Styleguide:** the dev-only route `/styleguide` (registered only when `import.meta.env.DEV`) shows palettes and all components.
- **`.back-office` scope:** wrap the admin area in it to switch the tokens to the neutral look (rounded, no skew, no hard shadow).
- **`.on-dark` scope:** put it on dark (teal) surfaces so text and focus rings switch to sand. Dark `Card` and ghost `Button` do this automatically.
- **Contrast rules:**
  - Yellow is never text on a light background.
  - Text on yellow is teal (`Button` accent, selected `Chip`, `Badge` accent).
  - Yellow fills on light surfaces get the 2 px teal frame.
  - Ghost `Button` is for dark backgrounds only; `Logo` needs `tone="dark"` on dark ones.
- **i18n:** `Toast` and `Sheet` need a translated `closeLabel` from the caller.

## API calls

- Use the shared axios instance from `src/utils/app-api.ts` (JWT attached, 401 logs out except on `LOGIN_PATH`).
- Wrap each call in `apiRequest(call, "fallback.i18nKey")`. It returns the response body and turns failures into an `Error` (server message, else the translated fallback key; original error in `cause`).
- Shared hooks: `useChangeLanguage` (`src/utils/`, persists the language for logged-in users), `usePriceCatalog` and `useEquipmentPool` (`src/pages/booking/`).
- Format dates with `dateLocale(i18n.language)` from `src/utils/util-functions.ts`.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

## Tests

Vitest + React Testing Library (jsdom).

- `npm test` runs all tests once, `npm run test:watch` runs in watch mode.
- Tests live next to the code as `*.test.ts(x)`; import `describe`/`it`/`expect`/`vi` explicitly from `vitest` (no globals).
- `src/test/setup.ts` loads jest-dom matchers, cleans up after each test and stubs `matchMedia`, `ResizeObserver`, `IntersectionObserver`, `scrollIntoView` and `scrollTo`.
- `src/test/render.tsx` exports `renderWithProviders(ui, { route })`, wrapping in a `MemoryRouter` and an i18next instance that returns translation keys.
- Query by role/label (`getByRole`, `getByLabelText`), not class names.
