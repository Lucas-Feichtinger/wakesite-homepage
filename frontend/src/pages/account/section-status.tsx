import { useTranslation } from "react-i18next";

export function SectionError() {
   const { t } = useTranslation();
   return (
      <p role="alert" className="text-sm text-destructive py-4">
         {t("account.loadFailed")}
      </p>
   );
}
