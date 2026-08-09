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
      <Card className="p-6 sm:p-8 card-shadow">
         <div className="flex flex-col sm:flex-row sm:items-stretch gap-6">
            <div className="flex-1 min-w-0">
               <SectionTitle>{t("booking.liftRental.startTime")}</SectionTitle>

               {loading ? (
                  <div className="rounded-xl border border-border bg-secondary/40 p-6 text-center text-sm text-muted-foreground">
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
                              disabled={!entry.bookable}
                              className={`font-mono rounded-lg border px-3.5 py-2 text-sm font-bold transition-colors ${
                                 selected
                                    ? "border-primary bg-primary text-white"
                                    : entry.bookable
                                      ? "border-green-300 bg-green-50 text-green-800 hover:bg-green-100"
                                      : "border-border bg-muted text-muted-foreground/50 cursor-not-allowed"
                              }`}
                           >
                              {formatHourLabel(entry.hour)}
                           </button>
                        );
                     })}
                  </div>
               )}
            </div>

            <div className="sm:border-l sm:border-border sm:pl-6 shrink-0 flex flex-col justify-center">
               <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  {t("booking.liftRental.rentalDuration")}
               </p>
               <div className="flex items-center gap-3">
                  <button
                     type="button"
                     onClick={() => onDurationChange(Math.max(1, duration - 1))}
                     disabled={duration <= 1}
                     className="rounded-full border border-border bg-white p-2 text-foreground hover:border-primary/40 disabled:opacity-30 transition-colors"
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
                     className="rounded-full border border-border bg-white p-2 text-foreground hover:border-primary/40 disabled:opacity-30 transition-colors"
                  >
                     <Plus className="w-4 h-4" />
                  </button>
               </div>
            </div>
         </div>
      </Card>
   );
}
