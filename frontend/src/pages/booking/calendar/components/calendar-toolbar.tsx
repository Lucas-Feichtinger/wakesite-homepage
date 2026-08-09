import { CalendarDays, ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { BookingMode } from "../../models/calendar-types";
import { ALL_SESSIONS_FILTER, sessionTypeToFilter } from "../use-calendar-data";

type Props = {
   bookingMode: BookingMode;
   onBookingModeChange: (mode: BookingMode) => void;
   selectedFilter: string;
   onFilterChange: (value: string) => void;
   rangeLabel: string;
   onPrev: () => void;
   onNext: () => void;
   prevDisabled?: boolean;
   nextDisabled?: boolean;
};

export function CalendarToolbar({
   bookingMode,
   onBookingModeChange,
   selectedFilter,
   onFilterChange,
   rangeLabel,
   onPrev,
   onNext,
   prevDisabled,
   nextDisabled,
}: Props) {
   const { t } = useTranslation();

   return (
      <div className="shrink-0 flex flex-col gap-4 border-b border-border px-5 py-3 lg:flex-row lg:items-center lg:justify-between">
         <div className="w-full md:w-auto justify-between md:justify-start inline-flex rounded-full border-0 md:border border-border bg-white p-1 self-start">
            <button
               onClick={() => onBookingModeChange("calendar")}
               className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase md:border-0 border border-border tracking-wide transition-colors ${
                  bookingMode === "calendar"
                     ? "bg-primary text-white"
                     : "text-muted-foreground hover:text-foreground"
               }`}
            >
               <CalendarDays className="w-3.5 h-3.5" />{" "}
               {t("booking.calendar.calendarTab")}
            </button>
            <button
               onClick={() => onBookingModeChange("rental")}
               className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase md:border-0 border border-border tracking-wide transition-colors ${
                  bookingMode === "rental"
                     ? "bg-primary text-white"
                     : "text-muted-foreground hover:text-foreground"
               }`}
            >
               <Zap className="w-3.5 h-3.5" /> {t("booking.calendar.rentalTab")}
            </button>
         </div>

         {bookingMode === "calendar" && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end lg:gap-4">
               <select
                  value={selectedFilter}
                  onChange={(e) => onFilterChange(e.target.value)}
                  className="hidden md:block rounded-lg border border-border bg-white px-3 py-2 text-sm font-semibold text-foreground focus:outline-none focus:border-primary"
               >
                  <option value={ALL_SESSIONS_FILTER}>
                     {t("booking.calendar.allSessions")}
                  </option>

                  {Object.entries(sessionTypeToFilter).map(([code, labelKey]) => (
                     <option key={code} value={code}>
                        {t(labelKey)}
                     </option>
                  ))}
               </select>

               <div className="flex items-center gap-2">
                  <button
                     onClick={onPrev}
                     disabled={prevDisabled}
                     className="rounded-lg border border-border bg-white p-2 text-foreground hover:border-primary/40 disabled:opacity-30 disabled:hover:border-border transition-colors"
                  >
                     <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="w-full md:w-auto rounded-lg border border-border bg-white px-4 py-2 text-sm font-bold text-foreground whitespace-nowrap">
                     {rangeLabel}
                  </div>
                  <button
                     onClick={onNext}
                     disabled={nextDisabled}
                     className="rounded-lg border border-border bg-white p-2 text-foreground hover:border-primary/40 disabled:opacity-30 disabled:hover:border-border transition-colors"
                  >
                     <ChevronRight className="w-4 h-4" />
                  </button>
               </div>
            </div>
         )}
      </div>
   );
}
