import { useCallback, useEffect, useMemo, useState } from "react";
import { bookingSessionApi } from "../../booking/booking-api";
import type { SessionCalendarEntry } from "../../booking/models/session-calendar-entry";
import type { SessionCreateRequest, SessionUpdateRequest } from "../../booking/booking-dto";
import { toIsoDate } from "../../../utils/util-functions";

export const START_HOUR = 8;
export const END_HOUR = 21;

export function formatLocalDateTime(date: Date): string {
   const year = date.getFullYear();
   const month = String(date.getMonth() + 1).padStart(2, "0");
   const day = String(date.getDate()).padStart(2, "0");
   const hours = String(date.getHours()).padStart(2, "0");
   const minutes = String(date.getMinutes()).padStart(2, "0");
   const seconds = String(date.getSeconds()).padStart(2, "0");
   return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

export type AdminCalendarDay = {
   date: Date;
   short: string;
   label: string;
   isoDate: string;
};

export type AdminCalendarSessionPosition = SessionCalendarEntry & {
   dayIndex: number;
   startRow: number;
   rowSpan: number;
   laneIndex: number;
   laneCount: number;
};

export function useAdminCalendar(rangeStart: Date, rangeEnd: Date) {
   const [sessions, setSessions] = useState<SessionCalendarEntry[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [reloadKey, setReloadKey] = useState(0);

   const reload = useCallback(() => setReloadKey((key) => key + 1), []);

   useEffect(() => {
      let active = true;

      async function load() {
         setLoading(true);
         setError(null);
         try {
            const data = await bookingSessionApi.getRangeAdmin(
               toIsoDate(rangeStart),
               toIsoDate(rangeEnd),
            );
            if (active) setSessions(data);
         } catch (err) {
            if (active) setError(err instanceof Error ? err.message : "Failed to load calendar.");
         } finally {
            if (active) setLoading(false);
         }
      }

      load();

      return () => {
         active = false;
      };
   }, [rangeStart, rangeEnd, reloadKey]);

   const upsertSession = useCallback((session: SessionCalendarEntry) => {
      setSessions((prev) => {
         const exists = prev.some((s) => s.id === session.id);
         return exists
            ? prev.map((s) => (s.id === session.id ? session : s))
            : [...prev, session];
      });
   }, []);

   const removeSession = useCallback((id: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== id));
   }, []);

   const weekDays = useMemo<AdminCalendarDay[]>(() => {
      return Array.from({ length: 7 }, (_, i) => {
         const date = new Date(rangeStart);
         date.setDate(date.getDate() + i);
         return {
            date,
            short: date.toLocaleDateString(undefined, { weekday: "short" }),
            label: date.toLocaleDateString(undefined, {
               day: "2-digit",
               month: "2-digit",
            }),
            isoDate: toIsoDate(date),
         };
      });
   }, [rangeStart]);

   const dropSession = useCallback(
      async (sessionId: string, dayIndex: number, hourIndex: number) => {
         const session = sessions.find((s) => s.id === sessionId);
         if (!session || session.sessionType === "CAMP") return;

         const originalStart = new Date(session.startTime);
         const originalEnd = new Date(session.endTime);
         const durationMs = originalEnd.getTime() - originalStart.getTime();

         const day = weekDays[dayIndex];
         if (!day) return;

         const newStart = new Date(day.date);
         newStart.setHours(hourIndex + START_HOUR, 0, 0, 0);
         const newEnd = new Date(newStart.getTime() + durationMs);

         const request: SessionUpdateRequest = {
            title: session.title,
            sessionType: session.sessionType,
            startTime: formatLocalDateTime(newStart),
            endTime: formatLocalDateTime(newEnd),
            capacity: session.capacity,
            bookedCount: session.bookedCount,
            status: session.status as SessionUpdateRequest["status"],
            isPublic: session.isPublic,
         };

         try {
            const updated = await bookingSessionApi.update(session.id, request);
            upsertSession(updated);
         } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to reschedule session.");
         }
      },
      [sessions, weekDays, upsertSession],
   );

   /** Duplicates every session in the currently loaded week into the week starting at targetWeekStart. */
   const copyWeekTo = useCallback(
      async (targetWeekStart: Date) => {
         const dayOffset = Math.round(
            (targetWeekStart.getTime() - rangeStart.getTime()) / (24 * 60 * 60 * 1000),
         );
         if (dayOffset === 0 || sessions.length === 0) {
            return { created: 0, failed: 0 };
         }

         const results = await Promise.allSettled(
            sessions.map((session) => {
               const newStart = new Date(session.startTime);
               newStart.setDate(newStart.getDate() + dayOffset);
               const newEnd = new Date(session.endTime);
               newEnd.setDate(newEnd.getDate() + dayOffset);

               const request: SessionCreateRequest = {
                  title: session.title,
                  sessionType: session.sessionType,
                  description: session.description,
                  startTime: formatLocalDateTime(newStart),
                  endTime: formatLocalDateTime(newEnd),
                  capacity: session.capacity,
                  isPublic: session.isPublic,
               };
               return bookingSessionApi.create(request);
            }),
         );

         const failed = results.filter((result) => result.status === "rejected").length;
         const created = results.length - failed;
         if (created > 0) reload();
         return { created, failed };
      },
      [sessions, rangeStart, reload],
   );

   /** Creates a copy of a session starting one day later with the same duration. */
   const duplicateSession = useCallback(
      async (session: SessionCalendarEntry) => {
         const newStart = new Date(session.startTime);
         newStart.setDate(newStart.getDate() + 1);
         const newEnd = new Date(session.endTime);
         newEnd.setDate(newEnd.getDate() + 1);

         const request: SessionCreateRequest = {
            title: session.title,
            sessionType: session.sessionType,
            description: session.description,
            startTime: formatLocalDateTime(newStart),
            endTime: formatLocalDateTime(newEnd),
            capacity: session.capacity,
            isPublic: session.isPublic,
         };
         const created = await bookingSessionApi.create(request);
         upsertSession(created);
         return created;
      },
      [upsertSession],
   );

   const timeRows = useMemo(() => {
      return Array.from({ length: END_HOUR - START_HOUR }, (_, i) => {
         const hour = i + START_HOUR;
         return `${String(hour).padStart(2, "0")}:00`;
      });
   }, []);

   const positionedSessions = useMemo(() => {
      return sessions.flatMap((session) => {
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
         const rowSpan = Math.max(1, Math.ceil((endMinutes - startMinutes) / rowMinutes));

         const isMultiDay = toIsoDate(start) !== toIsoDate(end);
         if (!isMultiDay) {
            const dayIndex = weekDays.findIndex((day) => day.isoDate === toIsoDate(start));
            if (dayIndex < 0) return [];
            return [{ ...session, dayIndex, startRow, rowSpan, laneIndex: 0, laneCount: 1 }];
         }

         const dayIsoDates: string[] = [];
         for (
            let day = new Date(start);
            toIsoDate(day) <= toIsoDate(end);
            day.setDate(day.getDate() + 1)
         ) {
            dayIsoDates.push(toIsoDate(day));
         }
         return dayIsoDates.flatMap((isoDate) => {
            const dayIndex = weekDays.findIndex((day) => day.isoDate === isoDate);
            if (dayIndex < 0) return [];
            return [{ ...session, dayIndex, startRow, rowSpan, laneIndex: 0, laneCount: 1 }];
         });
      });
   }, [sessions, weekDays]);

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
      sessions,
      loading,
      error,
      setError,
      weekDays,
      timeRows,
      positionedSessions: layoutSessions,
      reload,
      upsertSession,
      removeSession,
      dropSession,
      copyWeekTo,
      duplicateSession,
   };
}
