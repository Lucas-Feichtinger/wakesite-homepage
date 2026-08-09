import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui";

export function NotFoundMessage() {
   const { t } = useTranslation();

   return (
      <>
         <h1
            className="font-display font-black text-primary mb-4"
            style={{ fontSize: "clamp(3.5rem, 12vw, 7rem)", lineHeight: 1 }}
         >
            404
         </h1>

         <h2 className="section-heading-md mb-3">{t("notFound.title")}</h2>

         <p className="text-muted-foreground max-w-md mx-auto mb-10">
            {t("notFound.description")}
         </p>

         <div className="flex flex-wrap justify-center gap-4">
            <Button href="/">{t("notFound.backHome")}</Button>
            <Button href="/booking-calendar" variant="primary" rounded="xl">
               {t("notFound.bookSession")}
            </Button>
         </div>
      </>
   );
}
