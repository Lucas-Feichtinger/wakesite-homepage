import { Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { HourAvailability } from "../../booking-dto";
import { Card } from "../../../../components/ui";
import { SectionTitle } from "../../components/section-title";

function formatHourLabel(hour: string) {
   return hour.slice(0, 5);
}

type Props = {
   loading: boolean;
   availability: HourAvailability[];
   startHour: number | null;
   duration: number;
   maxDuration: number;
   onSelectHour: (hour: number, bookable: boolean) => void;
   onDurationChange: (duration: number) => void;
};

export function RentalTimePicker({
   loading,
   availability,
   startHour,
   duration,
   maxDuration,
   onSelectHour,
   onDurationChange,
}: Props) {
   const { t } = useTranslation();

   return (
      <Card className="p-6 sm:p-8">
         <div className="flex flex-col sm:flex-row sm:items-stretch gap-6">
            <div className="flex-1 min-w-0">
               <SectionTitle>{t("booking.liftRental.startTime")}</SectionTitle>

               {loading ? (
                  <div className="border-2 border-line bg-secondary p-6 text-center text-sm text-muted-foreground">
                     {t("booking.liftRental.availabilityLoading")}
                  </div>
               ) : (
                  <div className="flex flex-wrap gap-2">
                     {availability.map((entry) => {
                        const hour = Number(entry.hour.slice(0, 2));
                        const selected = startHour === hour;
                        return (
                           <button
                              key={entry.hour}
                              type="button"
                              onClick={() => onSelectHour(hour, entry.bookable)}
                              aria-pressed={selected}
                              disabled={!entry.bookable}
                              className={`focus-ring font-sans tabular-nums min-h-11 min-w-16 border-2 px-3.5 py-2 text-sm font-bold transition-colors ${
                                 selected
                                    ? "border-line bg-primary text-on-dark shadow-hard-sm"
                                    : entry.bookable
                                      ? "border-line bg-status-free-bg text-status-free-fg hover:bg-status-free-dot/30"
                                      : "border-status-full-dot bg-status-full-bg text-status-full-fg line-through cursor-not-allowed"
                              }`}
                           >
                              {formatHourLabel(entry.hour)}
                           </button>
                        );
                     })}
                  </div>
               )}
            </div>

            <div className="sm:border-l-2 sm:border-line sm:pl-6 shrink-0 flex flex-col justify-center">
               <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  {t("booking.liftRental.rentalDuration")}
               </p>
               <div className="flex items-center gap-3">
                  <button
                     type="button"
                     onClick={() => onDurationChange(Math.max(1, duration - 1))}
                     disabled={duration <= 1}
                     aria-label={t("booking.liftRental.durationDecrease")}
                     className="focus-ring flex size-11 items-center justify-center border-2 border-line bg-card text-foreground hover:bg-secondary disabled:opacity-30 transition-colors"
                  >
                     <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-display text-xl font-black text-foreground w-8 text-center">
                     {duration}h
                  </span>
                  <button
                     type="button"
                     onClick={() =>
                        onDurationChange(Math.min(maxDuration, duration + 1))
                     }
                     disabled={duration >= maxDuration}
                     aria-label={t("booking.liftRental.durationIncrease")}
                     className="focus-ring flex size-11 items-center justify-center border-2 border-line bg-card text-foreground hover:bg-secondary disabled:opacity-30 transition-colors"
                  >
                     <Plus className="w-4 h-4" />
                  </button>
               </div>
            </div>
         </div>
      </Card>
   );
}
