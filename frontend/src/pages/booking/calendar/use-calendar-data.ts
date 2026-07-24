import { useEffect, useMemo, useState } from "react";
import { bookingSessionApi } from "../booking-api";
import type { ViewMode } from "../models/calendar-types";
import type { SessionCalendarEntry } from "../models/session-calendar-entry";
import { toIsoDate } from "../../../utils/util-functions";

const START_HOUR = 8;
const END_HOUR = 21;
const ROW_HEIGHT = 65;

export const sessionTypeToFilter: Record<string, string> = {
   BEGINNER: "Beginner Session",
   ADVANCED: "Advanced Session",
   RENTAL: "Lift Rentals",
   CAMP: "Summer Camp",
   EVENING: "Evening Session",
};

export function useBookingCalendar(rangeStart: Date, rangeEnd: Date) {
   const [viewMode, setViewMode] = useState<ViewMode>("week");
   const [selectedFilter, setSelectedFilter] = useState("Alle Sessions");
   const [sessions, setSessions] = useState<SessionCalendarEntry[]>([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      let active = true;

      async function load() {
         setLoading(true);
         try {
            const data = await bookingSessionApi.getRange(
               toIsoDate(rangeStart),
               toIsoDate(rangeEnd),
            );
            if (active) setSessions(data);
         } finally {
            if (active) setLoading(false);
         }
      }

      load();

      return () => {
         active = false;
      };
   }, [rangeStart, rangeEnd]);

   const weekDays = useMemo(() => {
      return Array.from({ length: 7 }, (_, i) => {
         const date = new Date(rangeStart);
         date.setDate(date.getDate() + i);
         return {
            date,
            short: date.toLocaleDateString("de-AT", { weekday: "short" }),
            label: date.toLocaleDateString("de-AT", {
               day: "2-digit",
               month: "2-digit",
            }),
            isoDate: toIsoDate(date),
         };
      });
   }, [rangeStart]);

   const timeRows = useMemo(() => {
      return Array.from({ length: END_HOUR - START_HOUR }, (_, i) => {
         const hour = i + START_HOUR;
         return `${String(hour).padStart(2, "0")}:00`;
      });
   }, []);

   const filteredSessions = useMemo(() => {
      if (selectedFilter === "Alle Sessions") return sessions;
      return sessions.filter(
         (session) =>
            sessionTypeToFilter[session.sessionType] === selectedFilter,
      );
   }, [sessions, selectedFilter]);

   const positionedSessions = useMemo(() => {
      return filteredSessions.flatMap((session) => {
         const start = new Date(session.startTime);
         const end = new Date(session.endTime);

         const dayIndex = weekDays.findIndex(
            (day) => day.isoDate === toIsoDate(start),
         );
         if (dayIndex < 0) return [];

         const startMinutes = start.getHours() * 60 + start.getMinutes();
         const endMinutes = end.getHours() * 60 + end.getMinutes();
         const gridStartMinutes = START_HOUR * 60;
         const rowMinutes = 60;

         const startRow = Math.max(
            1,
            Math.floor((startMinutes - gridStartMinutes) / rowMinutes) + 1,
         );
         const rowSpan = Math.max(
            1,
            Math.ceil((endMinutes - startMinutes) / rowMinutes),
         );

         return [
            {
               ...session,
               dayIndex,
               startRow,
               rowSpan,
               topOffset: 0,
               height: 0,
            },
         ];
      });
   }, [filteredSessions, weekDays]);

   return {
      viewMode,
      setViewMode,
      selectedFilter,
      setSelectedFilter,
      loading,
      weekDays,
      timeRows,
      positionedSessions,
      rowHeight: ROW_HEIGHT,
   };
}
