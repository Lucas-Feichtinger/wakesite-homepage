import { useNavigate } from "react-router-dom";
import type { SessionCalendarEntry } from "../models/session-calendar-entry";
import { sessionTypeToFilter } from "./use-calendar-data";

type Status = "available" | "partial" | "full";

const STATUS_STYLES: Record<Status, { block: string; badge: string; label: string }> = {
   available: {
      block: "bg-green-50 border-green-300 hover:bg-green-100",
      badge: "bg-green-100 text-green-700",
      label: "Frei",
   },
   partial: {
      block: "bg-blue-50 border-blue-300 hover:bg-blue-100",
      badge: "bg-blue-100 text-blue-700",
      label: "Fast voll",
   },
   full: {
      block: "bg-red-50 border-red-300",
      badge: "bg-red-100 text-red-700",
      label: "Voll",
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
               {sessionTypeToFilter[session.sessionType] ?? session.sessionType}
            </span>
         </div>
         <div className="text-xs font-bold text-foreground truncate">
            {session.title}
         </div>
         <div className="font-mono text-[10px] text-muted-foreground">
            {start.toLocaleTimeString("de-AT", {
               hour: "2-digit",
               minute: "2-digit",
            })}
            {" – "}
            {end.toLocaleTimeString("de-AT", {
               hour: "2-digit",
               minute: "2-digit",
            })}
         </div>
         <span
            className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold ${styles.badge}`}
         >
            {styles.label} · {session.bookedCount}/{session.capacity}
         </span>
      </div>
   );
}
