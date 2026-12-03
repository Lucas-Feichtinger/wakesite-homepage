import { ArrowRight, Crown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../../components/ui";

type Props = {
   onSelect: () => void;
};

export function VipUpsellBanner({ onSelect }: Props) {
   const { t } = useTranslation();

   return (
      <Card variant="flat" className="p-5 sm:p-6 bg-primary text-on-dark on-dark">
         <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-on-dark/15 flex items-center justify-center shrink-0">
               <Crown className="w-5 h-5 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
               <span className="section-eyebrow text-accent">
                  {t("booking.direct.vipUpsellEyebrow")}
               </span>
               <h3 className="font-display text-xl font-black mt-1">
                  {t("booking.direct.vipUpsellTitle")}
               </h3>
               <p className="text-sm text-on-dark-muted mt-1">
                  {t("booking.direct.vipUpsellDescription")}
               </p>
               <button
                  type="button"
                  onClick={onSelect}
                  className="focus-ring inline-flex items-center gap-2 bg-accent text-accent-foreground border-2 border-line font-bold px-5 min-h-11 text-sm mt-3 shadow-hard-sm hover:bg-accent/85 transition-colors"
               >
                  {t("booking.direct.vipUpsellCta")}
                  <ArrowRight className="w-4 h-4" />
               </button>
            </div>
         </div>
      </Card>
   );
}
