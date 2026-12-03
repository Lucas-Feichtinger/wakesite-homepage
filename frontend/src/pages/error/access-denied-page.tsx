import { ShieldAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Container } from "../../components/ui";

/** Full-page 403 view with links back to the homepage and the login. */
export default function AccessDeniedPage() {
   const { t } = useTranslation();

   return (
      <div className="min-h-screen bg-background text-foreground flex items-center">
         <Container className="py-24 text-center">
            <div className="mb-6 flex justify-center">
               <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <ShieldAlert className="h-8 w-8 text-primary" />
               </div>
            </div>

            <p className="section-eyebrow mb-2">{t("accessDeniedPage.eyebrow")}</p>

            <h1 className="section-heading-md mb-3">
               {t("accessDeniedPage.title")}
            </h1>

            <p className="text-muted-foreground max-w-md mx-auto mb-10">
               {t("accessDeniedPage.description")}
            </p>

            <div className="flex flex-wrap justify-center gap-4">
               <Button href="/">{t("accessDeniedPage.backHome")}</Button>
               <Button href="/login" variant="primary" rounded="xl">
                  {t("accessDeniedPage.login")}
               </Button>
            </div>
         </Container>
      </div>
   );
}
