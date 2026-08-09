import { useTranslation } from "react-i18next";
import type { CalendarDay } from "../../models/calendar-types";
import { toIsoDate } from "../../../../utils/util-functions";

type Props = {
   weekDays: CalendarDay[];
   activeDayIndex: number;
   onSelectDay: (index: number) => void;
};

export function CalendarHeader({
   weekDays,
   activeDayIndex,
   onSelectDay,
}: Props) {
   const { t } = useTranslation();
   const todayIso = toIsoDate(new Date());

   return (
      <>
         <div className="shrink-0 hidden lg:grid grid-cols-[90px_repeat(7,minmax(140px,1fr))] border-b border-border bg-secondary/40">
            <div className="border-r border-border p-3">
               <span className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {t("booking.calendar.time")}
               </span>
            </div>

            {weekDays.map((day) => {
               const isToday = day.isoDate === todayIso;
               return (
                  <div
                     key={day.isoDate}
                     className="border-r border-border p-3 text-center last:border-r-0"
                  >
                     <div
                        className={`text-xs font-bold uppercase ${isToday ? "text-primary" : "text-muted-foreground"}`}
                     >
                        {day.short}
                     </div>
                     <div
                        className={`font-display text-lg font-black ${isToday ? "text-primary" : "text-foreground"}`}
                     >
                        {day.label}
                     </div>
                     {isToday && (
                        <div className="text-[9px] font-bold text-primary">
                           {t("booking.calendar.today")}
                        </div>
                     )}
                  </div>
               );
            })}
         </div>

         <div className="shrink-0 lg:hidden flex gap-2 overflow-x-auto border-b border-border bg-secondary/40 px-3 py-3">
            {weekDays.map((day, index) => {
               const isToday = day.isoDate === todayIso;
               const isActive = index === activeDayIndex;
               return (
                  <button
                     key={day.isoDate}
                     onClick={() => onSelectDay(index)}
                     className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl border px-3 py-2 min-w-13.5 transition-colors ${
                        isActive
                           ? "border-primary bg-primary text-white"
                           : "border-border bg-white text-foreground"
                     }`}
                  >
                     <span
                        className={`text-xs font-bold uppercase ${
                           isActive ? "text-white/80" : "text-muted-foreground"
                        }`}
                     >
                        {day.short}
                     </span>
                     <span className="font-display text-base font-black">
                        {day.label}
                     </span>
                     {isToday && (
                        <span
                           className={`text-[8px] font-bold ${isActive ? "text-white/80" : "text-primary"}`}
                        >
                           {t("booking.calendar.today")}
                        </span>
                     )}
                  </button>
               );
            })}
         </div>
      </>
   );
}
