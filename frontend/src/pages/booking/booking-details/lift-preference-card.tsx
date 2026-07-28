import { Check, Gauge, Rocket } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";
import { CARD_SHADOW } from "./booking-shared";
import type { LiftPref } from "./booking-shared";
import { SectionTitle } from "./section-title";

type Props = {
   liftPref: LiftPref;
   onLiftPrefChange: (value: LiftPref) => void;
};

const ICONS: Record<LiftPref, typeof Gauge> = {
   regular: Gauge,
   pro: Rocket,
};

export function LiftPreferenceCard({ liftPref, onLiftPrefChange }: Props) {
   const { t } = useTranslation();

   return (
      <Card className={`p-6 sm:p-8 h-full ${CARD_SHADOW}`}>
         <div className="flex items-center gap-2 mb-1">
            <SectionTitle>{t("booking.liftPreference.title")}</SectionTitle>
            <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full uppercase tracking-wide">
               {t("booking.liftPreference.optional")}
            </span>
         </div>
         <p className="text-xs text-muted-foreground mb-3">
            {t("booking.liftPreference.disclaimer")}
         </p>

         <div className="grid grid-cols-2 gap-3">
            {(["regular", "pro"] as LiftPref[]).map((pref) => {
               const active = liftPref === pref;
               const Icon = ICONS[pref];
               const features = t(`booking.liftPreference.${pref}.features`, {
                  returnObjects: true,
               }) as string[];
               return (
                  <button
                     key={pref}
                     type="button"
                     onClick={() => onLiftPrefChange(pref)}
                     className={`text-left rounded-2xl border-2 p-4 transition-all ${
                        active
                           ? "border-primary bg-secondary"
                           : "border-border bg-white hover:border-primary/40"
                     }`}
                  >
                     <div className="flex items-center justify-between">
                        <span
                           className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                              active
                                 ? "bg-primary text-white"
                                 : "bg-secondary text-primary"
                           }`}
                        >
                           <Icon className="w-4.5 h-4.5" />
                        </span>
                        {active && (
                           <Check className="w-4 h-4 text-primary shrink-0" />
                        )}
                     </div>

                     <p className="font-display text-base sm:text-lg font-black text-foreground mt-3 leading-tight">
                        {t(`booking.liftPreference.${pref}.name`)}
                     </p>

                     <p className="text-xs text-muted-foreground mt-2 leading-snug">
                        {t(`booking.liftPreference.${pref}.description`)}
                     </p>

                     <div className="flex flex-wrap gap-1 mt-2.5">
                        {features.map((feature) => (
                           <span
                              key={feature}
                              className="text-[10px] font-bold text-primary bg-white border border-primary/20 px-2 py-0.5 rounded-full"
                           >
                              {feature}
                           </span>
                        ))}
                     </div>
                  </button>
               );
            })}
         </div>
      </Card>
   );
}
