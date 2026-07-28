import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { SessionCalendarEntry } from "../models/session-calendar-entry";
import { sessionTypeToFilter } from "./use-calendar-data";

type Status = "available" | "partial" | "full";

const STATUS_STYLES: Record<Status, { block: string; badge: string; labelKey: string }> = {
   available: {
      block: "bg-green-50 border-green-300 hover:bg-green-100",
      badge: "bg-green-100 text-green-700",
      labelKey: "booking.calendar.statusAvailable",
   },
   partial: {
      block: "bg-blue-50 border-blue-300 hover:bg-blue-100",
      badge: "bg-blue-100 text-blue-700",
      labelKey: "booking.calendar.statusPartial",
   },
   full: {
      block: "bg-red-50 border-red-300",
      badge: "bg-red-100 text-red-700",
      labelKey: "booking.calendar.statusFull",
   },
};

function getStatus(bookedCount: number, capacity: number): Status {
   if (bookedCount >= capacity) return "full";
   if (bookedCount / capacity >= 0.6) return "partial";
   return "available";
}

type Props = {
   session: SessionCalendarEntry;
};

export function CalendarSessionBlock({ session }: Props) {
   const navigate = useNavigate();
   const { t, i18n } = useTranslation();
   const dateLocale = i18n.language.startsWith("de") ? "de-AT" : "en-US";
   const start = new Date(session.startTime);
   const end = new Date(session.endTime);
   const status = getStatus(session.bookedCount, session.capacity);
   const styles = STATUS_STYLES[status];

   const handleClick = () => {
      navigate(`/book/${session.id}`);
   };

   return (
      <div
         onClick={handleClick}
         role="button"
         tabIndex={0}
         className={`h-full rounded-lg border px-2 py-1.5 shadow-sm cursor-pointer transition-colors ${styles.block}`}
      >
         <div className="flex items-center justify-between gap-1">
            <span className="text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
               {t(sessionTypeToFilter[session.sessionType] ?? session.sessionType)}
            </span>
         </div>
         <div className="text-xs font-bold text-foreground truncate">
            {session.title}
         </div>
         <div className="font-mono text-[10px] text-muted-foreground">
            {start.toLocaleTimeString(dateLocale, {
               hour: "2-digit",
               minute: "2-digit",
            })}
            {" – "}
            {end.toLocaleTimeString(dateLocale, {
               hour: "2-digit",
               minute: "2-digit",
            })}
         </div>
         <span
            className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold ${styles.badge}`}
         >
            {t(styles.labelKey)} · {session.bookedCount}/{session.capacity}
         </span>
      </div>
   );
}
