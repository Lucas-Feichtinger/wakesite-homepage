import { Copy, Trash2, Users } from "lucide-react";
import type { AdminCalendarSessionPosition } from "./use-admin-calendar";

const STATUS_STYLES: Record<string, string> = {
   ACTIVE: "bg-blue-100 border-blue-400 text-blue-900",
   FULL: "bg-orange-100 border-orange-400 text-orange-900",
   CANCELLED: "bg-gray-100 border-gray-400 text-gray-500 line-through",
   COMPLETED: "bg-green-100 border-green-400 text-green-900",
};

type Props = {
   session: AdminCalendarSessionPosition;
   onSelect: (session: AdminCalendarSessionPosition) => void;
   onDragStart: (session: AdminCalendarSessionPosition) => void;
   onDelete: (session: AdminCalendarSessionPosition) => void;
   onDuplicate: (session: AdminCalendarSessionPosition) => void;
};

export default function AdminSessionBlock({
   session,
   onSelect,
   onDragStart,
   onDelete,
   onDuplicate,
}: Props) {
   const draggable = session.sessionType !== "CAMP";
   const styles = STATUS_STYLES[session.status] ?? STATUS_STYLES.ACTIVE;

   const start = new Date(session.startTime);
   const end = new Date(session.endTime);
   const timeLabel = `${start.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}–${end.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;

   const laneWidth = 100 / session.laneCount;

   return (
      <div
         role="button"
         tabIndex={0}
         draggable={draggable}
         onDragStart={(e) => {
            if (!draggable) {
               e.preventDefault();
               return;
            }
            e.dataTransfer.setData("text/plain", session.id);
            onDragStart(session);
         }}
         onClick={() => onSelect(session)}
         onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
               e.preventDefault();
               onSelect(session);
            }
         }}
         className={`absolute z-10 flex flex-col overflow-hidden rounded border px-1.5 py-1 text-left text-xs shadow-sm transition hover:shadow-md ${styles} ${
            draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
         }`}
         style={{
            gridColumn: `${session.dayIndex + 2} / span 1`,
            gridRow: `${session.startRow + 1} / span ${session.rowSpan}`,
            left: `${session.laneIndex * laneWidth}%`,
            width: `${laneWidth}%`,
         }}
         title={session.title}
      >
         <div className="absolute right-1 top-1 z-20 flex items-center gap-0.5">
            <button
               type="button"
               onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(session);
               }}
               title="Duplicate session"
               className="rounded p-1 text-gray-400 hover:bg-blue-50 hover:text-blue-600"
            >
               <Copy className="h-3.5 w-3.5" />
            </button>
            <button
               type="button"
               onClick={(e) => {
                  e.stopPropagation();
                  onDelete(session);
               }}
               title="Delete session"
               className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
            >
               <Trash2 className="h-3.5 w-3.5" />
            </button>
         </div>

         <div className="flex items-center gap-1 pr-6">
            <span className="truncate font-semibold">{session.title}</span>
            {session.sessionType === "RENTAL" && (
               <span className="shrink-0 rounded bg-amber-500 px-1 text-[10px] font-bold text-white">
                  LIFT
               </span>
            )}
         </div>
         <span className="truncate">{timeLabel}</span>
         <span className="flex items-center gap-0.5 truncate">
            <Users className="h-3 w-3" />
            {session.bookedCount}/{session.capacity}
         </span>
      </div>
   );
}
