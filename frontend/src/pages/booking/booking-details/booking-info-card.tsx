import { Backpack, ExternalLink, FileSignature, Languages, Timer } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";
import { SectionTitle } from "./section-title";
import { CARD_SHADOW } from "./booking-shared";

const WAIVER_URL = "https://waiver.smartwaiver.com/w/60368c170bf20/web/";

const INFO_ITEMS = [
   { icon: Timer, labelKey: "included", textKey: "includedText" },
   { icon: Backpack, labelKey: "toBring", textKey: "toBringText" },
   { icon: Languages, labelKey: "languages", textKey: "languagesText" },
] as const;

export function BookingInfoCard() {
   const { t } = useTranslation();

   return (
      <Card className={`p-6 sm:p-8 ${CARD_SHADOW}`}>
         <SectionTitle>{t("booking.info.title")}</SectionTitle>
         <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 mt-2">
            {INFO_ITEMS.map(({ icon: Icon, labelKey, textKey }) => (
               <div key={labelKey} className="flex gap-3">
                  <span className="w-9 h-9 rounded-full bg-secondary text-primary flex items-center justify-center shrink-0">
                     <Icon className="w-4.5 h-4.5" />
                  </span>
                  <div>
                     <p className="text-sm font-bold text-foreground">
                        {t(`booking.info.${labelKey}`)}
                     </p>
                     <p className="text-sm text-muted-foreground mt-0.5">
                        {t(`booking.info.${textKey}`)}
                     </p>
                  </div>
               </div>
            ))}

            <div className="flex gap-3">
               <span className="w-9 h-9 rounded-full bg-secondary text-primary flex items-center justify-center shrink-0">
                  <FileSignature className="w-4.5 h-4.5" />
               </span>
               <div>
                  <p className="text-sm font-bold text-foreground">
                     {t("booking.info.requirements")}
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                     {t("booking.info.requirementsText")}
                  </p>
                  <a
                     href={WAIVER_URL}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/70 transition-colors mt-2"
                  >
                     {t("booking.info.waiverLink")}
                     <ExternalLink className="w-3.5 h-3.5" />
                  </a>
               </div>
            </div>
         </div>
      </Card>
   );
}
