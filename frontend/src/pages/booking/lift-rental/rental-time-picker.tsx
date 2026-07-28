import { Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { HourAvailability } from "../booking-dto";
import { Card } from "../../../components/ui";

function formatHourLabel(hour: string) {
   return hour.slice(0, 5);
}

type Props = {
   loading: boolean;
   availability: HourAvailability[];
   startHour: number | null;
   duration: number;
   maxDuration: number;
   timeLabel: string;
   onSelectHour: (hour: number, bookable: boolean) => void;
   onDurationChange: (duration: number) => void;
};

export function RentalTimePicker({
   loading,
   availability,
   startHour,
   duration,
   maxDuration,
   timeLabel,
   onSelectHour,
   onDurationChange,
}: Props) {
   const { t } = useTranslation();

   return (
      <Card className="p-5 sm:p-6">
         <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
            {t("booking.liftRental.startTime")}
         </p>
         {loading ? (
            <div className="rounded-xl border border-border bg-secondary/40 p-6 text-center text-sm text-muted-foreground">
               {t("booking.liftRental.availabilityLoading")}
            </div>
         ) : (
            <>
               <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2 mb-4">
                  {availability.map((entry) => {
                     const hour = Number(entry.hour.slice(0, 2));
                     const selected = startHour === hour;
                     return (
                        <button
                           key={entry.hour}
                           type="button"
                           onClick={() => onSelectHour(hour, entry.bookable)}
                           disabled={!entry.bookable}
                           className={`font-mono rounded-lg border px-2 py-2.5 text-sm font-bold transition-colors ${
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

               {startHour !== null && (
                  <div className="rounded-xl border-2 border-primary bg-secondary/40 p-4 flex items-center justify-between gap-4">
                     <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                           {t("booking.liftRental.rentalDuration")}
                        </p>
                        <p className="font-display text-lg font-black text-foreground">
                           {timeLabel}
                        </p>
                     </div>
                     <div className="flex items-center gap-3">
                        <button
                           type="button"
                           onClick={() => onDurationChange(Math.max(1, duration - 1))}
                           disabled={duration <= 1}
                           className="rounded-full border border-border bg-white p-2 text-foreground hover:border-primary/40 disabled:opacity-30 transition-colors"
                        >
                           <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-display text-xl font-black text-foreground w-10 text-center">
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
               )}
            </>
         )}
      </Card>
   );
}
