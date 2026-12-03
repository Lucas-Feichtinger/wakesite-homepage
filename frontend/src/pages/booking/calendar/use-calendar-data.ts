import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { bookingSessionApi } from "../booking-api";
import type { ViewMode } from "../models/calendar-types";
import type { SessionCalendarEntry } from "../models/session-calendar-entry";
import { toIsoDate, dateLocale as getDateLocale } from "../../../utils/util-functions";
import { layoutWeekSessions } from "./session-layout";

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
   const dateLocale = getDateLocale(i18n.language);
   const [viewMode, setViewMode] = useState<ViewMode>("week");
   const [selectedFilter, setSelectedFilter] = useState(ALL_SESSIONS_FILTER);
   const [sessions, setSessions] = useState<SessionCalendarEntry[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(false);
   const [reloadKey, setReloadKey] = useState(0);

   const reload = useCallback(() => setReloadKey((key) => key + 1), []);

   useEffect(() => {
      let active = true;

      async function load() {
         setLoading(true);
         setError(false);
         try {
            const data = await bookingSessionApi.getRange(
               toIsoDate(rangeStart),
               toIsoDate(rangeEnd),
            );
            if (active) setSessions(data);
         } catch {
            if (active) {
               setSessions([]);
               setError(true);
            }
         } finally {
            if (active) setLoading(false);
         }
      }

      load();

      return () => {
         active = false;
      };
   }, [rangeStart, rangeEnd, reloadKey]);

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

   const layoutSessions = useMemo(
      () => layoutWeekSessions(filteredSessions, weekDays.map((d) => d.isoDate), START_HOUR),
      [filteredSessions, weekDays],
   );

   return {
      viewMode,
      setViewMode,
      selectedFilter,
      setSelectedFilter,
      loading,
      error,
      reload,
      weekDays,
      timeRows,
      positionedSessions: layoutSessions,
   };
}
