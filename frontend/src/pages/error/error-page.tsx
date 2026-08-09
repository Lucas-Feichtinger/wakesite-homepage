import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { Button, Container, Logo } from "../../components/ui";
import { NotFoundMessage } from "./not-found-message";

export default function ErrorPage() {
   const { t } = useTranslation();
   const error = useRouteError();

   if (isRouteErrorResponse(error) && error.status === 404) {
      return <NotFoundContent />;
   }

   return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
         <div className="py-8">
            <Container>
               <Logo />
            </Container>
         </div>

         <div className="flex-1 flex items-center">
            <Container className="py-16 text-center">
               <div className="mb-6 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                     <AlertTriangle className="h-8 w-8 text-destructive" />
                  </div>
               </div>

               <p className="section-eyebrow mb-2">{t("errorPage.eyebrow")}</p>

               <h1 className="section-heading-md mb-3">
                  {t("errorPage.title")}
               </h1>

               <p className="text-muted-foreground max-w-md mx-auto mb-10">
                  {t("errorPage.description")}
               </p>

               <div className="flex flex-wrap justify-center gap-4">
                  <Button onClick={() => window.location.reload()}>
                     {t("errorPage.retry")}
                  </Button>
                  <Button href="/" variant="primary" rounded="xl">
                     {t("errorPage.backHome")}
                  </Button>
               </div>
            </Container>
         </div>
      </div>
   );
}

function NotFoundContent() {
   return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
         <div className="py-8">
            <Container>
               <Logo />
            </Container>
         </div>

         <div className="flex-1 flex items-center">
            <Container className="py-16 text-center">
               <NotFoundMessage />
            </Container>
         </div>
      </div>
   );
}
