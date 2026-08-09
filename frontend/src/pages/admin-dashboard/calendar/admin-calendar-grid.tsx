import type { AdminCalendarDay, AdminCalendarSessionPosition } from "./use-admin-calendar";
import AdminSessionBlock from "./admin-session-block";

type Props = {
   weekDays: AdminCalendarDay[];
   timeRows: string[];
   positionedSessions: AdminCalendarSessionPosition[];
   onSelectSession: (session: AdminCalendarSessionPosition) => void;
   onDropSession: (sessionId: string, dayIndex: number, hourIndex: number) => void;
   onDeleteSession: (session: AdminCalendarSessionPosition) => void;
   onDuplicateSession: (session: AdminCalendarSessionPosition) => void;
};

export default function AdminCalendarGrid({
   weekDays,
   timeRows,
   positionedSessions,
   onSelectSession,
   onDropSession,
   onDeleteSession,
   onDuplicateSession,
}: Props) {
   const gridTemplateColumns = "70px repeat(7, minmax(120px, 1fr))";

   return (
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
         <div
            className="relative grid"
            style={{
               gridTemplateColumns,
               gridTemplateRows: `40px repeat(${timeRows.length}, 48px)`,
            }}
         >
            <div className="sticky top-0 z-20 border-b border-gray-200 bg-white" />
            {weekDays.map((day, dayIndex) => (
               <div
                  key={day.isoDate}
                  className="sticky top-0 z-20 flex flex-col items-center justify-center border-b border-l border-gray-200 bg-white text-xs font-semibold text-gray-600"
                  style={{ gridColumn: dayIndex + 2, gridRow: 1 }}
               >
                  <span>{day.short}</span>
                  <span className="text-gray-400">{day.label}</span>
               </div>
            ))}

            {timeRows.map((label, hourIndex) => (
               <div
                  key={label}
                  className="flex items-start justify-end border-b border-gray-100 pr-1 pt-0.5 text-[11px] text-gray-400"
                  style={{ gridColumn: 1, gridRow: hourIndex + 2 }}
               >
                  {label}
               </div>
            ))}

            {weekDays.map((day, dayIndex) =>
               timeRows.map((label, hourIndex) => (
                  <div
                     key={`${day.isoDate}-${label}`}
                     className="border-b border-l border-gray-100"
                     style={{ gridColumn: dayIndex + 2, gridRow: hourIndex + 2 }}
                     onDragOver={(e) => e.preventDefault()}
                     onDrop={(e) => {
                        e.preventDefault();
                        const sessionId = e.dataTransfer.getData("text/plain");
                        if (sessionId) onDropSession(sessionId, dayIndex, hourIndex);
                     }}
                  />
               )),
            )}

            {positionedSessions.map((session) => (
               <AdminSessionBlock
                  key={`${session.id}-${session.dayIndex}`}
                  session={session}
                  onSelect={onSelectSession}
                  onDragStart={() => {}}
                  onDelete={onDeleteSession}
                  onDuplicate={onDuplicateSession}
               />
            ))}
         </div>
      </div>
   );
}
