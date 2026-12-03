/**
 * Shared render helper for component tests: wraps the UI in a MemoryRouter and an i18next
 * instance that returns translation keys. Browser stubs (matchMedia etc.) live in setup.ts.
 *
 * By default every key resolves to itself (tests assert on keys, not copy). Pass `resources`
 * (a flat map of full key -> template, e.g. "a.b": "{{x}}!") to give specific keys real text or
 * interpolation; all other keys still return the key.
 */
import type { ReactElement } from "react";
import { render, type RenderResult } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { I18nextProvider } from "react-i18next";
import i18next from "i18next";

function createTestI18n(resources: Record<string, string>) {
   const instance = i18next.createInstance();
   void instance.init({
      lng: "en",
      resources: { en: { translation: resources } },
      // Flat keys: the full dotted key is the lookup key.
      keySeparator: false,
      parseMissingKeyHandler: (key: string) => key,
      interpolation: { escapeValue: false },
   });
   return instance;
}

interface RenderOptions {
   route?: string;
   /** Flat key -> template map registered as English translations. */
   resources?: Record<string, string>;
}

export function renderWithProviders(ui: ReactElement, { route = "/", resources = {} }: RenderOptions = {}): RenderResult {
   return render(
      <I18nextProvider i18n={createTestI18n(resources)}>
         <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </I18nextProvider>,
   );
}
