import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Waves } from "lucide-react";
import { Container } from "../../../components/ui";
import { CalendarGrid } from "./calendar-grid";
import { CalendarHeader } from "./calendar-header";
import { CalendarToolbar } from "./calendar-toolbar";
import { LiftRentalPicker } from "./lift-rental-picker";
import { DirectTicketsPanel } from "./direct-tickets-panel";
import { useBookingCalendar, sessionTypeToFilter } from "./use-calendar-data";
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

function formatRangeLabel(start: Date, end: Date) {
   return `${start.toLocaleDateString("de-AT", {
      day: "2-digit",
      month: "long",
      year: "numeric",
   })} - ${end.toLocaleDateString("de-AT", {
      day: "2-digit",
      month: "long",
      year: "numeric",
   })}`;
}

export default function BookingCalendarPage() {
   const [searchParams] = useSearchParams();
   const [currentDate, setCurrentDate] = useState(() => new Date());
   const [bookingMode, setBookingMode] = useState<BookingMode>(() =>
      searchParams.get("mode") === "rental" ? "rental" : "calendar",
   );

   const rangeStart = useMemo(() => startOfWeek(currentDate), [currentDate]);
   const rangeEnd = useMemo(() => addDays(rangeStart, 6), [rangeStart]);
   const [activeDayIndex, setActiveDayIndex] = useState(0);

   const {
      selectedFilter,
      setSelectedFilter,
      loading,
      weekDays,
      timeRows,
      positionedSessions,
      rowHeight,
   } = useBookingCalendar(rangeStart, rangeEnd);

   useEffect(() => {
      const type = searchParams.get("type");
      const filterLabel = type ? sessionTypeToFilter[type] : undefined;
      if (filterLabel) setSelectedFilter(filterLabel);
   }, [searchParams, setSelectedFilter]);

   useEffect(() => {
      const todayIso = toIsoDate(new Date());
      const todayIndex = weekDays.findIndex((day) => day.isoDate === todayIso);
      setActiveDayIndex(todayIndex >= 0 ? todayIndex : 0);
   }, [weekDays]);

   const rangeLabel = useMemo(
      () => formatRangeLabel(rangeStart, rangeEnd),
      [rangeStart, rangeEnd],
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
      <div className="min-h-screen pt-16 pb-16 bg-background">
         <div className="bg-primary text-white py-12 px-5">
            <Container>
               <span className="section-eyebrow text-orange-400">
                  Neusiedler See
               </span>
               <h1 className="font-display text-white mt-1 leading-none text-4xl sm:text-5xl font-black">
                  SESSION{" "}
                  <span className="font-mono text-orange-400">BUCHEN</span>
               </h1>
               <p className="text-sky-200 mt-3 text-sm sm:text-base max-w-lg flex items-center gap-2">
                  <Waves className="w-4 h-4 shrink-0" />
                  Wähle einen freien Slot im Kalender oder miete dir deinen
                  eigenen Lift.
               </p>
            </Container>
         </div>

         <div className="max-w-[1604px] mx-auto px-5 mt-8 xl:grid xl:grid-cols-[1fr_300px] xl:gap-6 xl:items-start">
            <section className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden">
               <CalendarToolbar
                  bookingMode={bookingMode}
                  onBookingModeChange={setBookingMode}
                  selectedFilter={selectedFilter}
                  onFilterChange={setSelectedFilter}
                  rangeLabel={
                     bookingMode === "calendar" ? rangeLabel : "Beliebiger Tag"
                  }
                  onPrev={handlePrev}
                  onNext={handleNext}
                  prevDisabled={bookingMode !== "calendar" || isCurrentWeek}
                  nextDisabled={bookingMode !== "calendar"}
               />

               {bookingMode === "rental" ? (
                  <LiftRentalPicker />
               ) : loading ? (
                  <div className="p-10 text-center text-sm text-muted-foreground">
                     Sessions werden geladen...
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
                        rowHeight={rowHeight}
                        activeDayIndex={activeDayIndex}
                     />
                  </>
               )}
            </section>

            <div className="mt-6 xl:mt-0">
               <DirectTicketsPanel />
            </div>
         </div>
      </div>
   );
}
