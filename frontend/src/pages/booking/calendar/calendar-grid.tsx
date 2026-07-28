import type {
   CalendarDay,
   CalendarSessionPosition,
} from "../models/calendar-types";
import { CalendarSessionBlock } from "./calendar-session-block";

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
         <div className="hidden lg:flex lg:flex-1 lg:min-h-0 overflow-x-auto">
            <div className="min-w-[1100px] w-full h-full">
               <div
                  className="relative bg-white h-full"
                  style={{
                     display: "grid",
                     gridTemplateColumns: "90px repeat(7, minmax(140px, 1fr))",
                     gridTemplateRows: `repeat(${timeRows.length}, minmax(0, 1fr))`,
                  }}
               >
                  {timeRows.map((time, index) => (
                     <div key={time} className="contents">
                        <div
                           className="font-mono border-r border-b border-border px-3 py-1 text-xs font-bold text-muted-foreground"
                           style={{ gridColumn: 1, gridRow: index }}
                        >
                           {time}
                        </div>

                        {weekDays.map((_, dayIndex) => (
                           <div
                              key={`${time}-${dayIndex}`}
                              className="border-r border-b border-border/60 last:border-r-0"
                              style={{
                                 gridColumn: dayIndex + 2,
                                 gridRow: index,
                              }}
                           />
                        ))}
                     </div>
                  ))}

                  {positionedSessions.map((session) => (
                     <div
                        key={session.id}
                        style={{
                           gridColumn: session.dayIndex + 2,
                           gridRow: `${session.startRow} / span ${session.rowSpan}`,
                           padding: "4px",
                           zIndex: 5,
                        }}
                     >
                        <CalendarSessionBlock session={session} />
                     </div>
                  ))}
               </div>
            </div>
         </div>

         <div className="lg:hidden">
            <div
               className="relative bg-white"
               style={{
                  display: "grid",
                  gridTemplateColumns: "60px 1fr",
                  gridTemplateRows: `repeat(${timeRows.length}, ${MOBILE_ROW_HEIGHT}px)`,
               }}
            >
               {timeRows.map((time, index) => (
                  <div key={time} className="contents">
                     <div
                        className="font-mono border-r border-b border-border p-2 text-[11px] font-bold text-muted-foreground"
                        style={{ gridColumn: 1, gridRow: index }}
                     >
                        {time}
                     </div>
                     <div
                        className="border-b border-border/60"
                        style={{ gridColumn: 2, gridRow: index }}
                     />
                  </div>
               ))}

               {activeDaySessions.map((session) => (
                  <div
                     key={session.id}
                     style={{
                        gridColumn: 2,
                        gridRow: `${session.startRow} / span ${session.rowSpan}`,
                        padding: "4px",
                        zIndex: 5,
                     }}
                  >
                     <CalendarSessionBlock session={session} />
                  </div>
               ))}
            </div>
         </div>
      </>
   );
}
