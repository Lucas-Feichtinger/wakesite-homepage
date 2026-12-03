import { toIsoDate } from "../../../utils/util-functions";

type Timed = { startTime: string; endTime: string };

/**
 * A session plus its week-grid placement: `dayIndex` is the column in the week, `startRow`/`rowSpan`
 * are 1-based hour rows, and `laneIndex` of `laneCount` is its side-by-side slot among overlaps.
 */
export type PositionedSession<T extends Timed> = T & {
   dayIndex: number;
   startRow: number;
   rowSpan: number;
   laneIndex: number;
   laneCount: number;
};

/**
 * Places sessions on the week grid (day column + hour rows) and assigns side-by-side lanes
 * to sessions that overlap on the same day, so they don't hide each other.
 * Multi-day sessions repeat on every visible day with the same rows.
 * @param weekIsoDates ISO dates (yyyy-MM-dd) of the visible days, in column order; sessions outside are dropped.
 * @param startHour first hour shown in the grid (row 1).
 */
export function layoutWeekSessions<T extends Timed>(
   sessions: T[],
   weekIsoDates: string[],
   startHour: number,
): PositionedSession<T>[] {
   const positioned = sessions.flatMap((session) => {
      const start = new Date(session.startTime);
      const end = new Date(session.endTime);

      const startMinutes = start.getHours() * 60 + start.getMinutes();
      const endMinutes = end.getHours() * 60 + end.getMinutes();
      const startRow = Math.max(
         1,
         Math.floor((startMinutes - startHour * 60) / 60) + 1,
      );
      const rowSpan = Math.max(1, Math.ceil((endMinutes - startMinutes) / 60));

      const endIso = toIsoDate(end);
      const days: string[] = [];
      for (
         const day = new Date(start);
         toIsoDate(day) <= endIso;
         day.setDate(day.getDate() + 1)
      ) {
         days.push(toIsoDate(day));
      }

      return days.flatMap((isoDate) => {
         const dayIndex = weekIsoDates.indexOf(isoDate);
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

   const byDay = new Map<number, PositionedSession<T>[]>();
   for (const session of positioned) {
      const bucket = byDay.get(session.dayIndex) ?? [];
      bucket.push(session);
      byDay.set(session.dayIndex, bucket);
   }

   const result: PositionedSession<T>[] = [];
   for (const daySessions of byDay.values()) {
      const sorted = [...daySessions].sort((a, b) => a.startRow - b.startRow);
      let cluster: PositionedSession<T>[] = [];
      let clusterEnd = -Infinity;

      const flushCluster = () => {
         if (cluster.length === 0) return;
         const laneEnds: number[] = [];
         const lanes = new Map<PositionedSession<T>, number>();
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
         if (cluster.length > 0 && s.startRow >= clusterEnd) {
            flushCluster();
            clusterEnd = -Infinity;
         }
         cluster.push(s);
         clusterEnd = Math.max(clusterEnd, s.startRow + s.rowSpan);
      }
      flushCluster();
   }

   return result;
}
