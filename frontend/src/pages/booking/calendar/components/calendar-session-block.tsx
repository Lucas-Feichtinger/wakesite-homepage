import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { SessionCalendarEntry } from "../../models/session-calendar-entry";
import { sessionTypeToFilter } from "../use-calendar-data";

type Status = "available" | "partial" | "full" | "private" | "past";

const STATUS_STYLES: Record<
   Status,
   { block: string; badge: string; labelKey: string }
> = {
   available: {
      block: "bg-green-50 border-green-300 hover:bg-green-100",
      badge: "bg-green-100 text-green-700",
      labelKey: "booking.calendar.statusAvailable",
   },
   partial: {
      block: "bg-amber-100/60 border-amber-300 hover:bg-amber-100",
      badge: "bg-amber-200/70 text-amber-800",
      labelKey: "booking.calendar.statusPartial",
   },
   full: {
      block: "bg-red-50 border-red-300 cursor-not-allowed",
      badge: "bg-red-100 text-red-700",
      labelKey: "booking.calendar.statusFull",
   },
   private: {
      block: "bg-gray-100 border-gray-300 cursor-not-allowed opacity-60",
      badge: "bg-gray-200 text-gray-500",
      labelKey: "booking.calendar.statusPrivate",
   },
   past: {
      block: "bg-gray-100 border-gray-300 cursor-not-allowed opacity-60",
      badge: "bg-gray-200 text-gray-500",
      labelKey: "booking.calendar.statusPast",
   },
};

function getStatus(
   bookedCount: number,
   capacity: number,
   isPublic: boolean,
   isPast: boolean,
): Status {
   if (!isPublic) return "private";
   if (isPast) return "past";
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
   const isPast = end.getTime() <= Date.now();
   const status = getStatus(
      session.bookedCount,
      session.capacity,
      session.isPublic,
      isPast,
   );
   const styles = STATUS_STYLES[status];
   const isBookable =
      status !== "private" && status !== "past" && status !== "full";

   const handleClick = () => {
      if (!isBookable) return;
      navigate(`/book/${session.id}`);
   };

   return (
      <div
         onClick={handleClick}
         role="button"
         tabIndex={isBookable ? 0 : -1}
         aria-disabled={!isBookable}
         className={`h-full rounded-lg border px-2 py-1.5 shadow-sm transition-colors ${isBookable ? "cursor-pointer" : ""} ${styles.block}`}
      >
         <div className="flex items-center justify-between gap-1">
            <span className="text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
               {t(
                  sessionTypeToFilter[session.sessionType] ??
                     session.sessionType,
               )}
            </span>
         </div>
         <div className="text-xs font-bold text-foreground truncate">
            {session.title}
         </div>
         <div className="font-mono text-xs text-muted-foreground">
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
