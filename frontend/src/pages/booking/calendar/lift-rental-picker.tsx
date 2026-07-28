import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { bookingSessionApi } from "../booking-api";
import type { DayAvailability } from "../booking-dto";
import { toIsoDate } from "../../../utils/util-functions";

function startOfMonth(date: Date) {
   return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, months: number) {
   return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

function startOfWeek(date: Date) {
   const d = new Date(date);
   d.setHours(0, 0, 0, 0);
   const day = d.getDay();
   const diff = day === 0 ? -6 : 1 - day;
   d.setDate(d.getDate() + diff);
   return d;
}

function addDays(date: Date, days: number) {
   const d = new Date(date);
   d.setDate(d.getDate() + days);
   return d;
}

function startOfToday() {
   const d = new Date();
   d.setHours(0, 0, 0, 0);
   return d;
}

const STATUS_STYLES: Record<
   DayAvailability["status"],
   { cell: string; labelKey: string }
> = {
   FREE: {
      cell: "bg-green-50 border-green-300 text-green-800 hover:bg-green-100",
      labelKey: "booking.calendar.statusAvailable",
   },
   LIMITED: {
      cell: "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100",
      labelKey: "booking.calendar.statusLimited",
   },
   FULL: {
      cell: "bg-red-50 border-red-200 text-red-800/60 cursor-not-allowed",
      labelKey: "booking.calendar.statusSoldOut",
   },
};

export function LiftRentalPicker() {
   const navigate = useNavigate();
   const { t, i18n } = useTranslation();
   const dateLocale = i18n.language.startsWith("de") ? "de-AT" : "en-US";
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
      <div className="p-5 sm:p-6 lg:flex-1 lg:min-h-0 lg:flex lg:flex-col">
         <div className="shrink-0 flex items-center justify-between mb-5">
            <button
               onClick={() => setCurrentMonth((m) => addMonths(m, -1))}
               disabled={isCurrentMonth}
               className="rounded-lg border border-border bg-white p-2 text-foreground hover:border-primary/40 disabled:opacity-30 transition-colors"
            >
               <ChevronLeft className="w-4 h-4" />
            </button>
            <p className="font-display text-xl font-black text-foreground">
               {currentMonth.toLocaleDateString(dateLocale, {
                  month: "long",
                  year: "numeric",
               })}
            </p>
            <button
               onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
               className="rounded-lg border border-border bg-white p-2 text-foreground hover:border-primary/40 transition-colors"
            >
               <ChevronRight className="w-4 h-4" />
            </button>
         </div>

         <div className="shrink-0 grid grid-cols-7 gap-1.5 mb-2">
            {weekdayLabels.map((label) => (
               <div
                  key={label}
                  className="font-display text-lg font-black text-foreground text-center"
               >
                  {label}
               </div>
            ))}
         </div>

         <div className="space-y-1.5 lg:flex-1 lg:min-h-0 lg:flex lg:flex-col lg:gap-1.5 lg:space-y-0">
            {weeks.map((week, i) => (
               <div
                  key={i}
                  className="grid grid-cols-7 gap-1.5 lg:flex-1 lg:min-h-0"
               >
                  {week.map((day) => {
                     const iso = toIsoDate(day);
                     const inMonth = day.getMonth() === currentMonth.getMonth();
                     const isPast = day < today;
                     const status = availability[iso];
                     const clickable =
                        inMonth && !isPast && status !== "FULL" && !loading;

                     return (
                        <button
                           key={iso}
                           onClick={() => handleSelectDay(day, status)}
                           disabled={!clickable}
                           title={
                              status ? t(STATUS_STYLES[status].labelKey) : undefined
                           }
                           className={`aspect-square lg:aspect-auto lg:h-full rounded-lg border text-sm font-bold transition-colors ${
                              !inMonth || isPast
                                 ? "border-transparent text-muted-foreground/30 cursor-not-allowed"
                                 : loading || !status
                                   ? "border-border bg-muted/40 text-muted-foreground/50"
                                   : STATUS_STYLES[status].cell
                           }`}
                        >
                           {day.getDate()}
                        </button>
                     );
                  })}
               </div>
            ))}
         </div>

         <div className="shrink-0 flex items-center gap-4 mt-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
               <span className="w-2.5 h-2.5 rounded-full bg-green-400" />{" "}
               {t("booking.calendar.statusAvailable")}
            </span>
            <span className="flex items-center gap-1.5">
               <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />{" "}
               {t("booking.calendar.statusLimited")}
            </span>
            <span className="flex items-center gap-1.5">
               <span className="w-2.5 h-2.5 rounded-full bg-red-300" />{" "}
               {t("booking.calendar.statusSoldOut")}
            </span>
         </div>
      </div>
   );
}
