import { Check, Gauge, Rocket } from "lucide-react";
import { Card } from "../../../components/ui";
import { CARD_SHADOW, LIFT_PRICES, UNIT_LABEL } from "./booking-shared";
import type { LiftPref, PriceKind } from "./booking-shared";
import { SectionTitle } from "./section-title";

type Props = {
   kind: PriceKind;
   liftPref: LiftPref;
   onLiftPrefChange: (value: LiftPref) => void;
};

const LIFT_INFO: Record<
   LiftPref,
   { name: string; tag: string; speed: string; icon: typeof Gauge }
> = {
   regular: { name: "Regular Lift", tag: "Alle Levels", speed: "35 km/h", icon: Gauge },
   pro: { name: "Pro Lift", tag: "Fortgeschritten", speed: "58 km/h", icon: Rocket },
};

export function LiftPreferenceCard({ kind, liftPref, onLiftPrefChange }: Props) {
   return (
      <Card className={`p-6 sm:p-8 h-full ${CARD_SHADOW}`}>
         <SectionTitle>Lift-Präferenz</SectionTitle>
         <div className="grid grid-cols-2 gap-3">
            {(["regular", "pro"] as LiftPref[]).map((pref) => {
               const active = liftPref === pref;
               const info = LIFT_INFO[pref];
               const Icon = info.icon;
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
                        {info.name}
                     </p>
                     <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                        {info.tag} · {info.speed}
                     </p>

                     <p className="font-display text-xl sm:text-2xl font-black text-primary mt-3">
                        €{LIFT_PRICES[kind][pref]}
                        <span className="font-sans text-muted-foreground font-normal text-xs ml-1">
                           {UNIT_LABEL[kind]}
                        </span>
                     </p>
                  </button>
               );
            })}
         </div>
      </Card>
   );
}
