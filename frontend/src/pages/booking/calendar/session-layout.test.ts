import { describe, expect, it } from "vitest";
import { layoutWeekSessions } from "./session-layout";

const week = ["2026-12-07", "2026-12-08", "2026-12-09"];
const s = (id: string, start: string, end: string) => ({
   id,
   startTime: start,
   endTime: end,
});

describe("layoutWeekSessions", () => {
   it("positions a single session", () => {
      const [r] = layoutWeekSessions(
         [s("a", "2026-12-08T10:00:00", "2026-12-08T12:00:00")],
         week,
         8,
      );
      expect(r).toMatchObject({
         dayIndex: 1,
         startRow: 3,
         rowSpan: 2,
         laneIndex: 0,
         laneCount: 1,
      });
   });

   it("gives overlapping sessions separate lanes", () => {
      const r = layoutWeekSessions(
         [
            s("a", "2026-12-07T10:00:00", "2026-12-07T12:00:00"),
            s("b", "2026-12-07T11:00:00", "2026-12-07T13:00:00"),
         ],
         week,
         8,
      );
      expect(r.map((x) => x.laneIndex).sort()).toEqual([0, 1]);
      expect(r.every((x) => x.laneCount === 2)).toBe(true);
   });

   it("lets non-overlapping sessions share a lane", () => {
      const r = layoutWeekSessions(
         [
            s("a", "2026-12-07T09:00:00", "2026-12-07T10:00:00"),
            s("b", "2026-12-07T10:00:00", "2026-12-07T11:00:00"),
         ],
         week,
         8,
      );
      expect(r.every((x) => x.laneIndex === 0 && x.laneCount === 1)).toBe(true);
   });

   it("clips a session starting before the first hour to row 1", () => {
      const [r] = layoutWeekSessions(
         [s("a", "2026-12-07T06:00:00", "2026-12-07T09:00:00")],
         week,
         8,
      );
      expect(r.startRow).toBe(1);
   });

   it("drops sessions outside the week", () => {
      expect(
         layoutWeekSessions(
            [s("a", "2026-12-20T10:00:00", "2026-12-20T11:00:00")],
            week,
            8,
         ),
      ).toEqual([]);
   });
});
