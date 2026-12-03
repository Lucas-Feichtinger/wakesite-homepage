import { useTranslation } from "react-i18next";
import { Badge } from "../../../../components/ui";
import { cn } from "../../../../utils/cn";
import type { CalendarDay } from "../../models/calendar-types";
import { toIsoDate } from "../../../../utils/util-functions";
import { GRID_COLS } from "./calendar-layout";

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
         <div
            className="xl:sticky xl:top-0 z-10 hidden shrink-0 border-b-2 border-line bg-secondary lg:grid"
            style={{ gridTemplateColumns: GRID_COLS }}
         >
            <div className="flex items-center border-r border-border px-2 py-2">
               <span className="font-display text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {t("booking.calendar.time")}
               </span>
            </div>

            {weekDays.map((day) => {
               const isToday = day.isoDate === todayIso;
               return (
                  <div
                     key={day.isoDate}
                     className={cn(
                        "flex min-w-0 flex-col items-center gap-0.5 border-r border-border px-1 py-2 text-center last:border-r-0",
                        isToday && "bg-card",
                     )}
                  >
                     <div className="font-display text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        {day.short}
                     </div>
                     <div className="font-display text-lg font-black tabular-nums text-foreground">
                        {day.label}
                     </div>
                     {isToday && (
                        <Badge variant="accent">
                           {t("booking.calendar.today")}
                        </Badge>
                     )}
                  </div>
               );
            })}
         </div>

         <div className="flex shrink-0 gap-2 overflow-x-auto border-b-2 border-line bg-secondary px-3 py-3 lg:hidden">
            {weekDays.map((day, index) => {
               const isToday = day.isoDate === todayIso;
               const isActive = index === activeDayIndex;
               return (
                  <button
                     key={day.isoDate}
                     type="button"
                     onClick={() => onSelectDay(index)}
                     aria-pressed={isActive}
                     className={cn(
                        "flex min-h-11 min-w-14 shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded-none border-2 border-line px-3 py-1.5 focus-ring motion-safe:transition-colors",
                        isActive
                           ? "bg-primary text-primary-foreground"
                           : "bg-card text-foreground hover:bg-muted",
                     )}
                  >
                     <span
                        className={cn(
                           "font-display text-xs font-bold uppercase tracking-wide",
                           !isActive && "text-muted-foreground",
                        )}
                     >
                        {day.short}
                     </span>
                     <span className="font-display text-base font-black tabular-nums">
                        {day.label}
                     </span>
                     {isToday && (
                        <Badge variant="accent">
                           {t("booking.calendar.today")}
                        </Badge>
                     )}
                  </button>
               );
            })}
         </div>
      </>
   );
}
