import { useTranslation } from "react-i18next";
import { Card, INPUT_CLASSES } from "../../components/ui";
import { languageOptions } from "../../layout/language-options";
import { useChangeLanguage } from "../../utils/use-change-language";

export function LanguageSection() {
   const { t, i18n } = useTranslation();
   const changeLanguage = useChangeLanguage();

   return (
      <Card className="bg-white p-6">
         <h2 className="section-heading-sm mb-4">
            {t("account.language.title")}
         </h2>
         <select
            value={i18n.resolvedLanguage}
            onChange={(e) => changeLanguage(e.target.value)}
            className={INPUT_CLASSES}
         >
            {languageOptions.map(({ language: label, code }) => (
               <option key={code} value={code}>
                  {label}
               </option>
            ))}
         </select>
      </Card>
   );
}
