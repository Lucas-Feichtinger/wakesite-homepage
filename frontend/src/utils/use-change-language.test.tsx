import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import i18next from "i18next";
import { useChangeLanguage } from "./use-change-language";

const updateLanguage = vi.fn();
let mockUser: { email: string } | null = null;

vi.mock("../pages/account/account-api", () => ({
   accountApi: { updateLanguage: (code: string) => updateLanguage(code) },
}));
vi.mock("../pages/authentication/auth-context", () => ({
   useAuth: () => ({ user: mockUser }),
}));

function setup() {
   const i18n = i18next.createInstance();
   void i18n.init({
      lng: "en",
      resources: { en: { translation: {} }, de: { translation: {} } },
   });
   const wrapper = ({ children }: { children: ReactNode }) => (
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
   );
   return { i18n, ...renderHook(() => useChangeLanguage(), { wrapper }) };
}

describe("useChangeLanguage", () => {
   beforeEach(() => {
      updateLanguage.mockReset().mockResolvedValue(undefined);
      mockUser = null;
   });

   it("changes the language without calling the API when logged out", () => {
      const { i18n, result } = setup();
      result.current("de");
      expect(i18n.language).toBe("de");
      expect(updateLanguage).not.toHaveBeenCalled();
   });

   it("persists the language when logged in and swallows API errors", async () => {
      mockUser = { email: "a@b.c" };
      updateLanguage.mockRejectedValue(new Error("boom"));
      const { i18n, result } = setup();
      result.current("de");
      expect(i18n.language).toBe("de");
      expect(updateLanguage).toHaveBeenCalledWith("de");
   });
});
