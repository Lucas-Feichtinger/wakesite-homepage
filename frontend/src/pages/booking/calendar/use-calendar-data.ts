import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { bookingSessionApi } from "../booking-api";
import type { ViewMode } from "../models/calendar-types";
import type { SessionCalendarEntry } from "../models/session-calendar-entry";
import { toIsoDate } from "../../../utils/util-functions";

const START_HOUR = 8;
const END_HOUR = 21;

export const ALL_SESSIONS_FILTER = "ALL";

/** Maps a session type code to its i18n key, used both for display and as the filter's own value. */
export const sessionTypeToFilter: Record<string, string> = {
   SESSION: "booking.calendar.sessionTypes.session",
   RENTAL: "booking.calendar.sessionTypes.rental",
   CAMP: "booking.calendar.sessionTypes.camp",
};

export function useBookingCalendar(rangeStart: Date, rangeEnd: Date) {
   const { i18n } = useTranslation();
   const dateLocale = i18n.language.startsWith("de") ? "de-AT" : "en-US";
   const [viewMode, setViewMode] = useState<ViewMode>("week");
   const [selectedFilter, setSelectedFilter] = useState(ALL_SESSIONS_FILTER);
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
            short: date.toLocaleDateString(dateLocale, { weekday: "short" }),
            label: date.toLocaleDateString(dateLocale, {
               day: "2-digit",
               month: "2-digit",
            }),
            isoDate: toIsoDate(date),
         };
      });
   }, [rangeStart, dateLocale]);

   const timeRows = useMemo(() => {
      return Array.from({ length: END_HOUR - START_HOUR }, (_, i) => {
         const hour = i + START_HOUR;
         return `${String(hour).padStart(2, "0")}:00`;
      });
   }, []);

   const filteredSessions = useMemo(() => {
      if (selectedFilter === ALL_SESSIONS_FILTER) return sessions;
      return sessions.filter((session) => session.sessionType === selectedFilter);
   }, [sessions, selectedFilter]);

   const positionedSessions = useMemo(() => {
      return filteredSessions.flatMap((session) => {
         const start = new Date(session.startTime);
         const end = new Date(session.endTime);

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

         const isMultiDay = toIsoDate(start) !== toIsoDate(end);
         if (!isMultiDay) {
            const dayIndex = weekDays.findIndex(
               (day) => day.isoDate === toIsoDate(start),
            );
            if (dayIndex < 0) return [];

            return [
               {
                  ...session,
                  dayIndex,
                  startRow,
                  rowSpan,
                  laneIndex: 0,
                  laneCount: 1,
               },
            ];
         }

         const dayIsoDates: string[] = [];
         for (
            let day = new Date(start);
            toIsoDate(day) < toIsoDate(end) ||
            toIsoDate(day) === toIsoDate(end);
            day.setDate(day.getDate() + 1)
         ) {
            dayIsoDates.push(toIsoDate(day));
         }
         return dayIsoDates.flatMap((isoDate) => {
            const dayIndex = weekDays.findIndex((day) => day.isoDate === isoDate);
            if (dayIndex < 0) return [];

            return [
               {
                  ...session,
                  dayIndex,
                  startRow,
                  rowSpan,
                  laneIndex: 0,
                  laneCount: 1,
               },
            ];
         });
      });
   }, [filteredSessions, weekDays]);

   /** Sessions overlapping on the same day/hours get side-by-side lanes instead of hiding each other. */
   const layoutSessions = useMemo(() => {
      const byDay = new Map<number, typeof positionedSessions>();
      for (const session of positionedSessions) {
         const bucket = byDay.get(session.dayIndex) ?? [];
         bucket.push(session);
         byDay.set(session.dayIndex, bucket);
      }

      const result: typeof positionedSessions = [];
      for (const daySessions of byDay.values()) {
         const sorted = [...daySessions].sort((a, b) => a.startRow - b.startRow);
         let cluster: typeof sorted = [];
         let clusterEnd = -Infinity;

         const flushCluster = () => {
            if (cluster.length === 0) return;
            const laneEnds: number[] = [];
            const lanes = new Map<(typeof cluster)[number], number>();
            for (const s of cluster) {
               let lane = laneEnds.findIndex((end) => end <= s.startRow);
               if (lane === -1) {
                  lane = laneEnds.length;
                  laneEnds.push(s.startRow + s.rowSpan);
               } else {
                  laneEnds[lane] = s.startRow + s.rowSpan;
               }
               lanes.set(s, lane);
            }
            const laneCount = laneEnds.length;
            for (const s of cluster) {
               result.push({ ...s, laneIndex: lanes.get(s)!, laneCount });
            }
            cluster = [];
         };

         for (const s of sorted) {
            if (cluster.length === 0 || s.startRow < clusterEnd) {
               cluster.push(s);
               clusterEnd = Math.max(clusterEnd, s.startRow + s.rowSpan);
            } else {
               flushCluster();
               cluster.push(s);
               clusterEnd = s.startRow + s.rowSpan;
            }
         }
         flushCluster();
      }

      return result;
   }, [positionedSessions]);

   return {
      viewMode,
      setViewMode,
      selectedFilter,
      setSelectedFilter,
      loading,
      weekDays,
      timeRows,
      positionedSessions: layoutSessions,
   };
}
