import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Waves } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Container } from "../../../components/ui";
import { CalendarGrid } from "./calendar-grid";
import { CalendarHeader } from "./calendar-header";
import { CalendarToolbar } from "./calendar-toolbar";
import { LiftRentalPicker } from "./lift-rental-picker";
import { DirectTicketsPanel } from "./direct-tickets-panel";
import { sessionTypeToFilter, useBookingCalendar } from "./use-calendar-data";
import type { BookingMode } from "../models/calendar-types";
import { toIsoDate } from "../../../utils/util-functions";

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

function todayIndexInRange(rangeStart: Date) {
   const todayIso = toIsoDate(new Date());
   for (let i = 0; i < 7; i++) {
      if (toIsoDate(addDays(rangeStart, i)) === todayIso) return i;
   }
   return 0;
}

function formatRangeLabel(start: Date, end: Date, locale: string) {
   return `${start.toLocaleDateString(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
   })} - ${end.toLocaleDateString(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
   })}`;
}

export default function BookingCalendarPage() {
   const { t, i18n } = useTranslation();
   const dateLocale = i18n.language.startsWith("de") ? "de-AT" : "en-US";
   const [searchParams] = useSearchParams();
   const [currentDate, setCurrentDate] = useState(() => new Date());
   const [bookingMode, setBookingMode] = useState<BookingMode>(() =>
      searchParams.get("mode") === "rental" ? "rental" : "calendar",
   );

   const rangeStart = useMemo(() => startOfWeek(currentDate), [currentDate]);
   const rangeEnd = useMemo(() => addDays(rangeStart, 6), [rangeStart]);
   const [activeDayIndex, setActiveDayIndex] = useState(() =>
      todayIndexInRange(rangeStart),
   );
   const [prevRangeStart, setPrevRangeStart] = useState(rangeStart);
   if (rangeStart !== prevRangeStart) {
      setPrevRangeStart(rangeStart);
      setActiveDayIndex(todayIndexInRange(rangeStart));
   }

   const {
      selectedFilter,
      setSelectedFilter,
      loading,
      weekDays,
      timeRows,
      positionedSessions,
   } = useBookingCalendar(rangeStart, rangeEnd);

   useEffect(() => {
      const type = searchParams.get("type");
      if (type && type in sessionTypeToFilter) setSelectedFilter(type);
   }, [searchParams, setSelectedFilter]);

   const rangeLabel = useMemo(
      () => formatRangeLabel(rangeStart, rangeEnd, dateLocale),
      [rangeStart, rangeEnd, dateLocale],
   );

   const isCurrentWeek =
      startOfWeek(new Date()).getTime() === rangeStart.getTime();

   const handlePrev = () => {
      setCurrentDate((prev) => addDays(prev, -7));
   };

   const handleNext = () => {
      setCurrentDate((prev) => addDays(prev, 7));
   };

   return (
      <div className="min-h-screen lg:h-dvh flex flex-col pb-16 lg:pb-0 bg-background lg:overflow-hidden">
         <div className="shrink-0 bg-linear-to-br from-primary to-[#083a66] text-white py-10 px-5 shadow-[0_8px_24px_-8px_rgba(11,79,138,0.5)]">
            <Container>
               <span className="section-eyebrow text-orange-300">
                  {t("booking.calendar.heroEyebrow")}
               </span>
               <h1 className="font-display text-white mt-1 leading-none text-3xl sm:text-4xl font-black">
                  {t("booking.calendar.heroTitleLine1")}{" "}
                  <span className="logo-heading font-black tracking-tight text-accent">
                     {t("booking.calendar.heroTitleHighlight")}
                  </span>
               </h1>
               <p className="text-sky-200 text-sm mt-2 flex items-center gap-2">
                  <Waves className="w-4 h-4 shrink-0" />
                  {t("booking.calendar.heroDescription")}
               </p>
            </Container>
         </div>

         <div className="lg:flex-1 lg:min-h-0 max-w-[1604px] w-full mx-auto px-5 py-4 lg:flex lg:gap-6 lg:items-stretch">
            <section className="lg:flex-1 lg:min-h-0 lg:flex lg:flex-col rounded-2xl border border-border bg-white shadow-sm overflow-hidden">
               <CalendarToolbar
                  bookingMode={bookingMode}
                  onBookingModeChange={setBookingMode}
                  selectedFilter={selectedFilter}
                  onFilterChange={setSelectedFilter}
                  rangeLabel={
                     bookingMode === "calendar"
                        ? rangeLabel
                        : t("booking.calendar.anyDay")
                  }
                  onPrev={handlePrev}
                  onNext={handleNext}
                  prevDisabled={bookingMode !== "calendar" || isCurrentWeek}
                  nextDisabled={bookingMode !== "calendar"}
               />

               {bookingMode === "rental" ? (
                  <LiftRentalPicker />
               ) : loading ? (
                  <div className="lg:flex-1 lg:min-h-0 flex items-center justify-center p-10 text-center text-sm text-muted-foreground">
                     {t("booking.calendar.sessionsLoading")}
                  </div>
               ) : (
                  <>
                     <CalendarHeader
                        weekDays={weekDays}
                        activeDayIndex={activeDayIndex}
                        onSelectDay={setActiveDayIndex}
                     />
                     <CalendarGrid
                        weekDays={weekDays}
                        timeRows={timeRows}
                        positionedSessions={positionedSessions}
                        activeDayIndex={activeDayIndex}
                     />
                  </>
               )}
            </section>

            <div className="mt-6 lg:mt-0 lg:w-75 lg:shrink-0 lg:h-full lg:overflow-y-auto">
               <DirectTicketsPanel />
            </div>
         </div>
      </div>
   );
}
