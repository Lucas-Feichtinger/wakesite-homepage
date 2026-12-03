import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../pages/authentication/auth-context";
import { accountApi } from "../pages/account/account-api";

/** Switches the UI language and, when logged in, persists it to the account (best effort). */
export function useChangeLanguage() {
   const { i18n } = useTranslation();
   const { user } = useAuth();

   return useCallback(
      (code: string) => {
         void i18n.changeLanguage(code);
         if (user) {
            accountApi.updateLanguage(code).catch(() => {
               // Non-critical: the UI already reflects the new language.
            });
         }
      },
      [i18n, user],
   );
}
