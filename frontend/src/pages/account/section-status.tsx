import { useTranslation } from "react-i18next";

export function SectionSpinner() {
   return (
      <div className="flex items-center justify-center py-8">
         <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
   );
}

export function SectionError() {
   const { t } = useTranslation();
   return (
      <p role="alert" className="text-sm text-red-600 py-4">
         {t("account.loadFailed")}
      </p>
   );
}
