import { useEffect, useState } from "react";
import i18next from "i18next";
import { useTranslation } from "react-i18next";
import { useAuth } from "../pages/authentication/auth-context";
import { accountApi } from "../pages/account/account-api";
import { languageOptions } from "./language-options";

export default function LanguageSelector() {
   const [language, setLanguage] = useState(i18next.language);

   const { i18n } = useTranslation();
   const { user } = useAuth();

   const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const selectedLanguage = e.target.value;
      setLanguage(selectedLanguage);
      i18next.changeLanguage(selectedLanguage);

      if (user) {
         accountApi.updateLanguage(selectedLanguage).catch(() => {
            // Non-critical: the UI already reflects the new language.
         });
      }
   };

   useEffect(() => {
      document.body.dir = i18n.dir();
   }, [i18n, i18n.language]);

   return (
      <select
         id="language"
         value={language}
         onChange={handleLanguageChange}
         className="p-2 border border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 focus:ring-opacity-50
         dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200 dark:focus:border-indigo-400 dark:focus:ring-indigo-700 dark:focus:ring-opacity-50"
      >
         {languageOptions.map(({ language, code }, key) => (
            <option value={code} key={key}>
               {language}
            </option>
         ))}
      </select>
   );
}
