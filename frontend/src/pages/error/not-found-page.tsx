import { Compass } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Container } from "../../components/ui";
import { NotFoundMessage } from "./not-found-message";

export default function NotFoundPage() {
   const { t } = useTranslation();

   return (
      <div className="min-h-screen bg-background text-foreground flex items-center">
         <Container className="py-24 text-center">
            <div className="mb-6 flex justify-center">
               <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Compass className="h-8 w-8 text-primary" />
               </div>
            </div>

            <p className="section-eyebrow mb-2">{t("notFound.eyebrow")}</p>

            <NotFoundMessage />
         </Container>
      </div>
   );
}
