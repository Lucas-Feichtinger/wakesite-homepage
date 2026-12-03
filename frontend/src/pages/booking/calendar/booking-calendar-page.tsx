import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, Waves } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
   Button,
   Container,
   EmptyState,
   Skeleton,
} from "../../../components/ui";
import { CalendarGrid } from "./components/calendar-grid";
import { CalendarHeader } from "./components/calendar-header";
import { CalendarToolbar } from "./components/calendar-toolbar";
import { LiftRentalPicker } from "./components/lift-rental-picker";
import { DirectTicketsPanel } from "./components/direct-tickets-panel";
import { sessionTypeToFilter, useBookingCalendar } from "./use-calendar-data";
import type { BookingMode } from "../models/calendar-types";
import { addDays, startOfWeek, toIsoDate, dateLocale as getDateLocale } from "../../../utils/util-functions";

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
   const dateLocale = getDateLocale(i18n.language);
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
      error,
      reload,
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
      <div className="min-h-screen xl:h-dvh flex flex-col pb-16 xl:pb-0 bg-background xl:overflow-hidden">
         <div className="on-dark shrink-0 bg-primary py-6 px-5 sm:py-10">
            <Container>
               <span className="section-eyebrow text-on-dark">
                  {t("booking.calendar.heroEyebrow")}
               </span>
               <h1 className="font-display text-on-dark mt-1 leading-none text-3xl sm:text-4xl font-black">
                  {t("booking.calendar.heroTitleLine1")}{" "}
                  <span className="logo-heading font-black tracking-tight text-accent">
                     {t("booking.calendar.heroTitleHighlight")}
                  </span>
               </h1>
               <p className="text-on-dark-muted text-sm mt-2 flex items-center gap-2">
                  <Waves className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {t("booking.calendar.heroDescription")}
               </p>
            </Container>
         </div>

         <div className="flex flex-col xl:flex-1 xl:min-h-0 max-w-[1604px] w-full mx-auto px-5 py-4 xl:flex-row xl:gap-6 xl:items-stretch">
            <section className="order-2 xl:order-none xl:flex-1 xl:min-h-0 xl:flex xl:flex-col border-2 border-line bg-card shadow-hard overflow-hidden">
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
                  <div
                     role="status"
                     className="grid gap-3 p-5 xl:flex-1 lg:grid-cols-7"
                  >
                     <span className="sr-only">
                        {t("booking.calendar.sessionsLoading")}
                     </span>
                     {Array.from({ length: 7 }, (_, col) => (
                        <div
                           key={col}
                           className={
                              col === 0
                                 ? "space-y-3"
                                 : "hidden space-y-3 lg:block"
                           }
                        >
                           <Skeleton className="h-10 w-full" />
                           <Skeleton className="h-24 w-full" />
                           <Skeleton className="h-24 w-full" />
                           <Skeleton className="h-24 w-full" />
                        </div>
                     ))}
                  </div>
               ) : error ? (
                  <div className="p-5 xl:flex-1">
                     <EmptyState
                        icon={<AlertTriangle className="h-7 w-7" />}
                        title={t("booking.calendar.loadErrorTitle")}
                        text={t("booking.calendar.loadErrorText")}
                        action={
                           <Button variant="primary" onClick={reload}>
                              {t("booking.calendar.retry")}
                           </Button>
                        }
                     />
                  </div>
               ) : (
                  <div className="xl:flex xl:min-h-0 xl:flex-1 xl:flex-col xl:overflow-y-auto">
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
                  </div>
               )}
            </section>

            <div className="order-1 xl:order-none mb-6 xl:mb-0 xl:w-75 xl:shrink-0 xl:h-full xl:overflow-y-auto">
               <DirectTicketsPanel />
            </div>
         </div>
      </div>
   );
}
