import { Fragment, useEffect, useState } from "react";
import { CalendarDays, Copy, Trash2, Waves } from "lucide-react";
import { bookingSessionApi } from "../../booking/booking-api";
import type { SessionCalendarEntry } from "../../booking/models/session-calendar-entry";
import type { SessionCreateRequest } from "../../booking/booking-dto";
import { addDays, dateLocale, formatSessionDateRange, toIsoDate } from "../../../utils/util-functions";
import i18n from "../../../utils/i18n";
import { formatLocalDateTime } from "./use-admin-calendar";
import ConfirmDialog from "../components/confirm-dialog";

const LOOKAHEAD_DAYS = 60;

export default function UpcomingSpecialSessions() {
   const [sessions, setSessions] = useState<SessionCalendarEntry[]>([]);
   const [now, setNow] = useState(() => Date.now());
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      let active = true;

      async function load() {
         setLoading(true);
         setError(null);
         try {
            const now = new Date();
            const data = await bookingSessionApi.getRangeAdmin(
               toIsoDate(now),
               toIsoDate(addDays(now, LOOKAHEAD_DAYS)),
            );
            if (active) {
               setSessions(data);
               setNow(Date.now());
            }
         } catch (err) {
            if (active) setError(err instanceof Error ? err.message : "Failed to load sessions.");
         } finally {
            if (active) setLoading(false);
         }
      }

      load();
      return () => {
         active = false;
      };
   }, []);

   const [deletingId, setDeletingId] = useState<string | null>(null);
   const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
   const [pendingDelete, setPendingDelete] = useState<SessionCalendarEntry | null>(null);

   async function handleDelete(session: SessionCalendarEntry) {
      setDeletingId(session.id);
      try {
         await bookingSessionApi.remove(session.id);
         setSessions((prev) => prev.filter((s) => s.id !== session.id));
      } catch (err) {
         setError(err instanceof Error ? err.message : "Failed to delete session.");
      } finally {
         setDeletingId(null);
      }
   }

   async function handleDuplicate(session: SessionCalendarEntry) {
      setDuplicatingId(session.id);
      try {
         const newStart = new Date(session.startTime);
         newStart.setDate(newStart.getDate() + 1);
         const newEnd = new Date(session.endTime);
         newEnd.setDate(newEnd.getDate() + 1);

         const request: SessionCreateRequest = {
            title: session.title,
            sessionType: session.sessionType,
            description: session.description,
            startTime: formatLocalDateTime(newStart),
            endTime: formatLocalDateTime(newEnd),
            capacity: session.capacity,
            isPublic: session.isPublic,
         };
         const created = await bookingSessionApi.create(request);
         setSessions((prev) => [...prev, created]);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Failed to duplicate session.");
      } finally {
         setDuplicatingId(null);
      }
   }

   const upcoming = sessions
      .filter((session) => session.sessionType === "RENTAL" || session.sessionType === "CAMP")
      .filter((session) => new Date(session.endTime).getTime() >= now)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

   return (
      <Fragment>
      <div className="flex w-full flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 lg:w-72 lg:shrink-0">
         <h2 className="text-sm font-semibold text-gray-700">Upcoming rentals & camps</h2>

         {loading ? (
            <p className="text-sm text-gray-400">Loading…</p>
         ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
         ) : upcoming.length === 0 ? (
            <p className="text-sm text-gray-400">Nothing scheduled in the next {LOOKAHEAD_DAYS} days.</p>
         ) : (
            <ul className="flex max-h-125 flex-col gap-2 overflow-y-auto">
               {upcoming.map((session) => (
                  <li
                     key={session.id}
                     className="relative rounded border border-gray-200 px-3 py-2 pr-14 text-sm"
                  >
                     <div className="absolute right-2 top-2 flex items-center gap-0.5">
                        <button
                           onClick={() => handleDuplicate(session)}
                           disabled={duplicatingId === session.id}
                           title="Duplicate session"
                           className="rounded p-1 text-gray-400 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
                        >
                           <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                           onClick={() => setPendingDelete(session)}
                           disabled={deletingId === session.id}
                           title="Delete session"
                           className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                           <Trash2 className="h-3.5 w-3.5" />
                        </button>
                     </div>

                     <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                        {session.sessionType === "CAMP" ? (
                           <CalendarDays className="h-3.5 w-3.5" />
                        ) : (
                           <Waves className="h-3.5 w-3.5" />
                        )}
                        {session.sessionType === "CAMP" ? "Kids camp" : "Lift rental"}
                     </div>
                     <div className="font-medium text-gray-800">{session.title}</div>
                     <div className="text-xs text-gray-500">
                        {new Date(session.startTime).toLocaleDateString(undefined, {
                           weekday: "short",
                           day: "2-digit",
                           month: "2-digit",
                        })}{" "}
                        {new Date(session.startTime).toLocaleTimeString(undefined, {
                           hour: "2-digit",
                           minute: "2-digit",
                        })}
                        {" – "}
                        {new Date(session.endTime).toLocaleDateString(undefined, {
                           weekday: "short",
                           day: "2-digit",
                           month: "2-digit",
                        })}{" "}
                        {new Date(session.endTime).toLocaleTimeString(undefined, {
                           hour: "2-digit",
                           minute: "2-digit",
                        })}
                     </div>
                     <div className="text-xs text-gray-400">
                        {session.bookedCount}/{session.capacity} booked
                     </div>
                  </li>
               ))}
            </ul>
         )}
      </div>

      {pendingDelete && (
         <ConfirmDialog
            title="Delete session"
            message={`Delete "${pendingDelete.title}"? This cannot be undone.`}
            detail={formatSessionDateRange(pendingDelete.startTime, pendingDelete.endTime, dateLocale(i18n.language))}
            onCancel={() => setPendingDelete(null)}
            onConfirm={() => {
               handleDelete(pendingDelete);
               setPendingDelete(null);
            }}
         />
      )}
      </Fragment>
   );
}
