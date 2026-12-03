import type { CSSProperties } from "react";
import type {
   CalendarDay,
   CalendarSessionPosition,
} from "../../models/calendar-types";
import { CalendarSessionBlock } from "./calendar-session-block";
import { GRID_COLS } from "./calendar-layout";

const MOBILE_ROW_HEIGHT = 56;

type Props = {
   weekDays: CalendarDay[];
   timeRows: string[];
   positionedSessions: CalendarSessionPosition[];
   activeDayIndex: number;
};

export function CalendarGrid({
   weekDays,
   timeRows,
   positionedSessions,
   activeDayIndex,
}: Props) {
   const activeDaySessions = positionedSessions.filter(
      (session) => session.dayIndex === activeDayIndex,
   );

   return (
      <>
         <div
            className="relative hidden bg-card lg:grid xl:flex-1 grid-rows-[repeat(var(--rows),64px)] xl:grid-rows-[repeat(var(--rows),minmax(64px,1fr))]"
            style={
               {
                  gridTemplateColumns: GRID_COLS,
                  "--rows": timeRows.length,
               } as CSSProperties
            }
         >
            {timeRows.map((time, index) => (
               <div key={time} className="contents">
                  <div
                     className="border-r border-b border-border px-2 py-1 font-sans text-xs font-bold tabular-nums text-muted-foreground"
                     style={{ gridColumn: 1, gridRow: index + 1 }}
                  >
                     {time}
                  </div>

                  {weekDays.map((_, dayIndex) => (
                     <div
                        key={`${time}-${dayIndex}`}
                        className="border-r border-b border-border last:border-r-0"
                        style={{
                           gridColumn: dayIndex + 2,
                           gridRow: index + 1,
                        }}
                     />
                  ))}
               </div>
            ))}

            {positionedSessions.map((session) => (
               <div
                  key={`${session.id}-${session.dayIndex}`}
                  className="min-w-0"
                  style={{
                     gridColumn: session.dayIndex + 2,
                     gridRow: `${session.startRow} / span ${session.rowSpan}`,
                     width: `${100 / session.laneCount}%`,
                     marginLeft: `${(100 / session.laneCount) * session.laneIndex}%`,
                     padding: "4px",
                     zIndex: 5,
                  }}
               >
                  <CalendarSessionBlock
                     session={session}
                     rowSpan={session.rowSpan}
                  />
               </div>
            ))}
         </div>

         <div className="lg:hidden">
            <div
               className="relative bg-card"
               style={{
                  display: "grid",
                  gridTemplateColumns: "56px minmax(0, 1fr)",
                  gridTemplateRows: `repeat(${timeRows.length}, ${MOBILE_ROW_HEIGHT}px)`,
               }}
            >
               {timeRows.map((time, index) => (
                  <div key={time} className="contents">
                     <div
                        className="border-r border-b border-border p-2 font-sans text-[11px] font-bold tabular-nums text-muted-foreground"
                        style={{ gridColumn: 1, gridRow: index + 1 }}
                     >
                        {time}
                     </div>
                     <div
                        className="border-b border-border"
                        style={{ gridColumn: 2, gridRow: index + 1 }}
                     />
                  </div>
               ))}

               {activeDaySessions.map((session) => (
                  <div
                     key={`${session.id}-${session.dayIndex}`}
                     className="min-w-0"
                     style={{
                        gridColumn: 2,
                        gridRow: `${session.startRow} / span ${session.rowSpan}`,
                        width: `${100 / session.laneCount}%`,
                        marginLeft: `${(100 / session.laneCount) * session.laneIndex}%`,
                        padding: "4px",
                        zIndex: 5,
                     }}
                  >
                     <CalendarSessionBlock
                        session={session}
                        rowSpan={session.rowSpan}
                     />
                  </div>
               ))}
            </div>
         </div>
      </>
   );
}
