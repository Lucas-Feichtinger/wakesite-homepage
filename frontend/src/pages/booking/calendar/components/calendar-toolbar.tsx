import {
   CalendarDays,
   ChevronLeft,
   ChevronRight,
   History,
   Lock,
   Zap,
   type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Chip, INPUT_CLASSES } from "../../../../components/ui";
import { cn } from "../../../../utils/cn";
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

const ARROW_BUTTON_CLASSES =
   "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-none border-2 border-line bg-card text-foreground focus-ring motion-safe:transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card";

const LEGEND: { dot?: string; icon?: LucideIcon; labelKey: string }[] = [
   { dot: "bg-status-free-dot", labelKey: "booking.calendar.statusAvailable" },
   { dot: "bg-status-few-dot", labelKey: "booking.calendar.statusPartial" },
   { dot: "bg-status-full-dot", labelKey: "booking.calendar.statusFull" },
   { icon: Lock, labelKey: "booking.calendar.statusPrivate" },
   { icon: History, labelKey: "booking.calendar.statusPast" },
];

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
      <div className="flex shrink-0 flex-col gap-3 border-b-2 border-line px-5 py-3">
         <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex w-full gap-2 self-start md:w-auto">
               <Chip
                  selected={bookingMode === "calendar"}
                  onClick={() => onBookingModeChange("calendar")}
                  className="flex-1 md:flex-none"
               >
                  <CalendarDays className="size-4" aria-hidden="true" />
                  {t("booking.calendar.calendarTab")}
               </Chip>
               <Chip
                  selected={bookingMode === "rental"}
                  onClick={() => onBookingModeChange("rental")}
                  className="flex-1 md:flex-none"
               >
                  <Zap className="size-4" aria-hidden="true" />
                  {t("booking.calendar.rentalTab")}
               </Chip>
            </div>

            {bookingMode === "calendar" && (
               <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end lg:gap-4">
                  <select
                     value={selectedFilter}
                     onChange={(e) => onFilterChange(e.target.value)}
                     aria-label={t("booking.calendar.filterLabel")}
                     className={cn(
                        INPUT_CLASSES,
                        "hidden md:block md:w-auto font-semibold",
                     )}
                  >
                     <option value={ALL_SESSIONS_FILTER}>
                        {t("booking.calendar.allSessions")}
                     </option>

                     {Object.entries(sessionTypeToFilter).map(
                        ([code, labelKey]) => (
                           <option key={code} value={code}>
                              {t(labelKey)}
                           </option>
                        ),
                     )}
                  </select>

                  <div className="flex w-full min-w-0 items-center gap-2 md:w-auto">
                     <button
                        type="button"
                        onClick={onPrev}
                        aria-label={t("booking.calendar.prevWeek")}
                        disabled={prevDisabled}
                        className={ARROW_BUTTON_CLASSES}
                     >
                        <ChevronLeft className="size-5" aria-hidden="true" />
                     </button>
                     {/* Label may wrap below sm so both arrows stay visible at 360 px. */}
                     <div
                        aria-live="polite"
                        className="flex min-h-11 min-w-0 flex-1 items-center justify-center border-2 border-line bg-card px-2 text-center font-display text-sm font-bold tabular-nums text-foreground sm:whitespace-nowrap sm:px-4 sm:text-base md:flex-none"
                     >
                        {rangeLabel}
                     </div>
                     <button
                        type="button"
                        onClick={onNext}
                        aria-label={t("booking.calendar.nextWeek")}
                        disabled={nextDisabled}
                        className={ARROW_BUTTON_CLASSES}
                     >
                        <ChevronRight className="size-5" aria-hidden="true" />
                     </button>
                  </div>
               </div>
            )}
         </div>

         {bookingMode === "calendar" && (
            <ul
               aria-label={t("booking.calendar.legendLabel")}
               className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground"
            >
               {LEGEND.map(({ dot, icon: Icon, labelKey }) => (
                  <li key={labelKey} className="flex items-center gap-1.5">
                     {Icon ? (
                        <Icon className="size-3.5" aria-hidden="true" />
                     ) : (
                        <span
                           className={cn("size-2.5 rounded-full", dot)}
                           aria-hidden="true"
                        />
                     )}
                     {t(labelKey)}
                  </li>
               ))}
            </ul>
         )}
      </div>
   );
}
