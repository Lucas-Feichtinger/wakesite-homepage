/**
 * Global Vitest setup (jsdom): registers jest-dom matchers, unmounts after each test and stubs
 * browser APIs jsdom lacks. `matchMedia` returns `matches: false` by default; tests that need
 * reduced motion override it locally (see sheet.test.tsx).
 */
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
   cleanup();
});

// jsdom has no matchMedia (framer-motion / prefers-reduced-motion checks).
Object.defineProperty(window, "matchMedia", {
   writable: true,
   configurable: true,
   value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
   }),
});

// jsdom gaps: layout observers and scrolling APIs.
class ResizeObserverStub {
   observe(): void {}
   unobserve(): void {}
   disconnect(): void {}
}
class IntersectionObserverStub {
   readonly root = null;
   readonly rootMargin = "";
   readonly scrollMargin = "";
   readonly thresholds: ReadonlyArray<number> = [];
   observe(): void {}
   unobserve(): void {}
   disconnect(): void {}
   takeRecords(): IntersectionObserverEntry[] {
      return [];
   }
}
window.ResizeObserver ??= ResizeObserverStub;
window.IntersectionObserver ??= IntersectionObserverStub;
Element.prototype.scrollIntoView ??= () => {};
window.scrollTo = vi.fn();
