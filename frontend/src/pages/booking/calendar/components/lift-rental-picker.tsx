import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, TriangleAlert, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { bookingSessionApi } from "../../booking-api";
import type { DayAvailability } from "../../booking-dto";
import {
   addDays,
   addMonths,
   startOfMonth,
   startOfToday,
   startOfWeek,
   toIsoDate, dateLocale as getDateLocale } from "../../../../utils/util-functions";

const STATUS_STYLES: Record<
   DayAvailability["status"],
   { cell: string; labelKey: string }
> = {
   FREE: {
      cell: "bg-status-free-bg text-status-free-fg border-status-free-dot motion-safe:hover:shadow-hard-sm",
      labelKey: "booking.calendar.statusAvailable",
   },
   LIMITED: {
      cell: "bg-status-few-bg text-status-few-fg border-status-few-dot motion-safe:hover:shadow-hard-sm",
      labelKey: "booking.calendar.statusLimited",
   },
   FULL: {
      cell: "bg-status-full-bg text-status-full-fg border-status-full-dot opacity-60 cursor-not-allowed",
      labelKey: "booking.calendar.statusSoldOut",
   },
};

const ARROW_CLASSES =
   "flex h-11 w-11 shrink-0 items-center justify-center border-2 border-line bg-card text-foreground focus-ring motion-safe:transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card";

export function LiftRentalPicker() {
   const navigate = useNavigate();
   const { t, i18n } = useTranslation();
   const dateLocale = getDateLocale(i18n.language);
   const weekdayLabels = t("booking.calendar.weekdaysShort", {
      returnObjects: true,
   }) as string[];
   const today = useMemo(() => startOfToday(), []);
   const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(today));
   const [availability, setAvailability] = useState<
      Record<string, DayAvailability["status"]>
   >({});
   const [loading, setLoading] = useState(true);

   const monthEnd = useMemo(
      () =>
         new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0),
      [currentMonth],
   );

   const weeks = useMemo(() => {
      const gridStart = startOfWeek(currentMonth);
      const gridEnd = startOfWeek(monthEnd);
      const days: Date[] = [];
      for (let d = gridStart; d <= addDays(gridEnd, 6); d = addDays(d, 1)) {
         days.push(d);
      }
      const result: Date[][] = [];
      for (let i = 0; i < days.length; i += 7) {
         result.push(days.slice(i, i + 7));
      }
      return result;
   }, [currentMonth, monthEnd]);

   useEffect(() => {
      let active = true;

      async function load() {
         setLoading(true);
         try {
            const data = await bookingSessionApi.getRentalAvailabilityRange(
               toIsoDate(currentMonth),
               toIsoDate(monthEnd),
            );
            if (active) {
               setAvailability(
                  Object.fromEntries(data.map((d) => [d.date, d.status])),
               );
            }
         } finally {
            if (active) setLoading(false);
         }
      }

      load();

      return () => {
         active = false;
      };
   }, [currentMonth, monthEnd]);

   const isCurrentMonth =
      toIsoDate(currentMonth) === toIsoDate(startOfMonth(today));

   function handleSelectDay(
      day: Date,
      status: DayAvailability["status"] | undefined,
   ) {
      if (day < today) return;
      if (status === "FULL" || status === undefined) return;

      navigate("/booking-calendar/rental", {
         state: { date: toIsoDate(day) },
      });
   }

   return (
      <div className="p-5 sm:p-6 xl:flex-1 xl:min-h-0 xl:flex xl:flex-col">
         <div className="shrink-0 flex items-center justify-between mb-5">
            <button
               type="button"
               onClick={() => setCurrentMonth((m) => addMonths(m, -1))}
               disabled={isCurrentMonth}
               aria-label={t("booking.calendar.rentalPrevMonth")}
               className={ARROW_CLASSES}
            >
               <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="font-display text-xl font-bold uppercase tracking-wide tabular-nums text-foreground">
               {currentMonth.toLocaleDateString(dateLocale, {
                  month: "long",
                  year: "numeric",
               })}
            </p>
            <button
               type="button"
               onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
               aria-label={t("booking.calendar.rentalNextMonth")}
               className={ARROW_CLASSES}
            >
               <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
         </div>

         <div className="shrink-0 grid grid-cols-7 gap-1.5 mb-2">
            {weekdayLabels.map((label) => (
               <div
                  key={label}
                  className="font-display text-base font-bold uppercase tracking-wide text-foreground text-center"
               >
                  {label}
               </div>
            ))}
         </div>

         <div className="space-y-1.5 xl:flex-1 xl:min-h-0 xl:flex xl:flex-col xl:gap-1.5 xl:space-y-0">
            {weeks.map((week, i) => (
               <div
                  key={i}
                  className="grid grid-cols-7 gap-1.5 xl:flex-1 xl:min-h-0"
               >
                  {week.map((day) => {
                     const iso = toIsoDate(day);
                     const inMonth = day.getMonth() === currentMonth.getMonth();
                     const isPast = day < today;
                     const status = availability[iso];
                     const clickable =
                        inMonth && !isPast && status !== "FULL" && !loading;

                     const isToday = inMonth && iso === toIsoDate(today);
                     const statusLabel = status
                        ? t(STATUS_STYLES[status].labelKey)
                        : undefined;
                     const ariaLabel = [
                        day.toLocaleDateString(dateLocale, {
                           weekday: "long",
                           day: "numeric",
                           month: "long",
                           year: "numeric",
                        }),
                        isToday ? t("booking.calendar.today") : undefined,
                        inMonth && !isPast ? statusLabel : undefined,
                     ]
                        .filter(Boolean)
                        .join(", ");

                     return (
                        <button
                           key={iso}
                           type="button"
                           onClick={() => handleSelectDay(day, status)}
                           disabled={!clickable}
                           aria-label={ariaLabel}
                           title={statusLabel}
                           className={`relative aspect-square xl:aspect-auto xl:h-full border-2 font-display text-base sm:text-lg font-bold tabular-nums focus-ring motion-safe:transition-colors ${
                              !inMonth || isPast
                                 ? "border-transparent text-muted-foreground/30 cursor-not-allowed"
                                 : loading || !status
                                   ? "border-border bg-muted/40 text-muted-foreground/50"
                                   : STATUS_STYLES[status].cell
                           }`}
                        >
                           {day.getDate()}
                           {inMonth &&
                           !isPast &&
                           !loading &&
                           status === "LIMITED" ? (
                              <>
                                 <TriangleAlert
                                    aria-hidden="true"
                                    className="absolute right-1 top-1 hidden h-3 w-3 sm:block"
                                 />
                                 <span
                                    aria-hidden="true"
                                    className="absolute inset-x-0 bottom-1.5 mx-auto size-1.5 rounded-full bg-status-few-dot sm:hidden"
                                 />
                              </>
                           ) : null}
                           {inMonth &&
                           !isPast &&
                           !loading &&
                           status === "FULL" ? (
                              <>
                                 <X
                                    aria-hidden="true"
                                    className="absolute right-1 top-1 hidden h-3 w-3 sm:block"
                                 />
                                 <span
                                    aria-hidden="true"
                                    className="absolute inset-x-0 bottom-1.5 mx-auto size-1.5 rounded-full bg-status-full-dot sm:hidden"
                                 />
                              </>
                           ) : null}
                           {isToday ? (
                              <span
                                 aria-hidden="true"
                                 className="absolute inset-x-0 bottom-0 h-1 bg-primary"
                              />
                           ) : null}
                        </button>
                     );
                  })}
               </div>
            ))}
         </div>

         <ul
            aria-label={t("booking.calendar.legendLabel")}
            className="shrink-0 flex flex-wrap items-center gap-x-4 gap-y-1 mt-5 text-xs font-bold uppercase tracking-wide text-muted-foreground"
         >
            <li className="flex items-center gap-1.5">
               <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full bg-status-free-dot"
               />{" "}
               {t("booking.calendar.statusAvailable")}
            </li>
            <li className="flex items-center gap-1.5">
               <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-status-few-dot sm:hidden"
               />
               <TriangleAlert
                  aria-hidden="true"
                  className="hidden h-3 w-3 text-status-few-fg sm:block"
               />{" "}
               {t("booking.calendar.statusLimited")}
            </li>
            <li className="flex items-center gap-1.5">
               <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-status-full-dot sm:hidden"
               />
               <X
                  aria-hidden="true"
                  className="hidden h-3 w-3 text-status-full-fg sm:block"
               />{" "}
               {t("booking.calendar.statusSoldOut")}
            </li>
         </ul>
      </div>
   );
}
