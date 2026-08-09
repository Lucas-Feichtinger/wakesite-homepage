import type { SessionCalendarEntry } from "./session-calendar-entry";

export type ViewMode = "3days" | "week" | "month";

export type BookingMode = "calendar" | "rental";

export type CalendarDay = {
   date: Date;
   short: string;
   label: string;
   isoDate: string;
};

export type CalendarSessionPosition = SessionCalendarEntry & {
   dayIndex: number;
   startRow: number;
   rowSpan: number;
   laneIndex: number;
   laneCount: number;
};
