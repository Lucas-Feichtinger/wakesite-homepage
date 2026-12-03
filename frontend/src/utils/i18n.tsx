import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import enTranslation from "../locales/en/translation.json";
import deTranslation from "../locales/de/translation.json";

i18n
   .use(LanguageDetector)
   .use(initReactI18next)
   .init({
      resources: {
         en: { translation: enTranslation },
         de: { translation: deTranslation },
      },
      fallbackLng: "en",
      detection: {
         order: ["localStorage", "navigator"],
         caches: ["localStorage"],
      },
      interpolation: {
         escapeValue: false,
      },
   });

const syncHtmlLang = (lng: string) => {
   document.documentElement.lang = lng.split("-")[0];
};
syncHtmlLang(i18n.resolvedLanguage ?? i18n.language ?? "en");
i18n.on("languageChanged", syncHtmlLang);

export default i18n;
