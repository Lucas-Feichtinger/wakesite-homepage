import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Copy, Plus } from "lucide-react";
import { bookingSessionApi } from "../../booking/booking-api";
import type { SessionCalendarEntry } from "../../booking/models/session-calendar-entry";
import { useAdminCalendar, type AdminCalendarSessionPosition } from "./use-admin-calendar";
import AdminCalendarGrid from "./admin-calendar-grid";
import SessionDetailPanel from "./session-detail-panel";
import UpcomingSpecialSessions from "./upcoming-special-sessions";
import ConfirmDialog from "../components/confirm-dialog";
import {
   addDays,
   dateLocale,
   formatSessionDateRange,
   startOfWeek,
   toIsoDate,
} from "../../../utils/util-functions";
import i18n from "../../../utils/i18n";

function formatWeekOption(weekStart: Date): string {
   const end = addDays(weekStart, 4);
   const format = (date: Date) =>
      date.toLocaleDateString(dateLocale(i18n.language), { day: "2-digit", month: "2-digit" });
   return `${format(weekStart)} – ${format(end)}`;
}

export default function AdminCalendarPage() {
   const [weekAnchor, setWeekAnchor] = useState(() => startOfWeek(new Date()));
   const rangeStart = useMemo(() => weekAnchor, [weekAnchor]);
   const rangeEnd = useMemo(() => addDays(weekAnchor, 6), [weekAnchor]);

   const {
      loading,
      error,
      setError,
      weekDays,
      timeRows,
      positionedSessions,
      sessions,
      upsertSession,
      removeSession,
      dropSession,
      copyWeekTo,
      duplicateSession,
   } = useAdminCalendar(rangeStart, rangeEnd);

   const [selectedSession, setSelectedSession] = useState<SessionCalendarEntry | null>(null);
   const [showPanel, setShowPanel] = useState(false);

   const weekOptions = useMemo(
      () => Array.from({ length: 12 }, (_, i) => addDays(rangeStart, (i + 1) * 7)),
      [rangeStart],
   );
   const [showCopyMenu, setShowCopyMenu] = useState(false);
   const [targetDate, setTargetDate] = useState(() => toIsoDate(addDays(rangeStart, 7)));
   const [copying, setCopying] = useState(false);
   const [copyMessage, setCopyMessage] = useState<string | null>(null);

   // Reset copy-menu state when the visible week changes (derived during render).
   const [prevRangeStart, setPrevRangeStart] = useState(rangeStart);
   if (prevRangeStart !== rangeStart) {
      setPrevRangeStart(rangeStart);
      setTargetDate(toIsoDate(addDays(rangeStart, 7)));
      setCopyMessage(null);
   }

   const targetWeekStart = useMemo(
      () => startOfWeek(new Date(`${targetDate}T00:00:00`)),
      [targetDate],
   );
   const isSameWeek = targetWeekStart.getTime() === rangeStart.getTime();

   async function handleCopyWeek() {
      setCopying(true);
      setCopyMessage(null);
      try {
         const result = await copyWeekTo(targetWeekStart);
         setCopyMessage(
            result.failed > 0
               ? `Copied ${result.created} session(s), ${result.failed} failed.`
               : result.created === 0
                 ? "No sessions to copy."
                 : `Copied ${result.created} session(s) to ${formatWeekOption(targetWeekStart)}.`,
         );
      } finally {
         setCopying(false);
      }
   }

   const [pendingDeleteSession, setPendingDeleteSession] =
      useState<AdminCalendarSessionPosition | null>(null);

   // No entry for the open dialog's session = unknown (loading or failed): generic warning.
   const [confirmedCounts, setConfirmedCounts] = useState<{ id: string; count: number } | null>(null);
   const pendingDeleteId = pendingDeleteSession?.id;
   useEffect(() => {
      if (!pendingDeleteId) return;
      let active = true;
      bookingSessionApi
         .getSessionBookings(pendingDeleteId)
         .then((data) => {
            if (active) setConfirmedCounts({ id: pendingDeleteId, count: data.filter((b) => b.status === "CONFIRMED").length });
         })
         .catch(() => {});
      return () => {
         active = false;
         setConfirmedCounts(null); // a reopened dialog must not show a stale count
      };
   }, [pendingDeleteId]);

   const pendingConfirmedCount = confirmedCounts && confirmedCounts.id === pendingDeleteId ? confirmedCounts.count : null;
   const cascadeWarning =
      pendingConfirmedCount !== null
         ? pendingConfirmedCount > 0
            ? ` All ${pendingConfirmedCount} bookings will be cancelled and the customers notified.`
            : ""
         : (pendingDeleteSession?.bookedCount ?? 0) > 0
           ? " All bookings of this session will be cancelled and the customers notified."
           : "";

   async function handleDeleteSession(position: AdminCalendarSessionPosition) {
      try {
         await bookingSessionApi.remove(position.id);
         removeSession(position.id);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Failed to delete session.");
      }
   }

   async function handleDuplicateSession(position: AdminCalendarSessionPosition) {
      try {
         await duplicateSession(position);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Failed to duplicate session.");
      }
   }

   function openEdit(position: AdminCalendarSessionPosition) {
      const original = sessions.find((s) => s.id === position.id);
      if (!original) return;
      setSelectedSession(original);
      setShowPanel(true);
   }

   function openCreate() {
      setSelectedSession(null);
      setShowPanel(true);
   }

   function closePanel() {
      setShowPanel(false);
      setSelectedSession(null);
   }

   function handleSaved(session: SessionCalendarEntry) {
      upsertSession(session);
      closePanel();
   }

   function handleBookingsChanged(session: SessionCalendarEntry) {
      upsertSession(session);
      setSelectedSession(session);
   }

   function handleDeleted(id: string) {
      removeSession(id);
      closePanel();
   }

   return (
      <div className="flex flex-col gap-4 p-4">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
               <button
                  onClick={() => setWeekAnchor((prev) => addDays(prev, -7))}
                  className="rounded border border-gray-300 p-1.5 hover:bg-gray-50"
               >
                  <ChevronLeft className="h-4 w-4" />
               </button>
               <button
                  onClick={() => setWeekAnchor((prev) => addDays(prev, 7))}
                  className="rounded border border-gray-300 p-1.5 hover:bg-gray-50"
               >
                  <ChevronRight className="h-4 w-4" />
               </button>
               <span className="text-sm font-medium text-gray-600">
                  {weekDays[0]?.label} – {weekDays[6]?.label}
               </span>
            </div>

            <div className="flex items-center gap-2">
               <div className="relative">
                  <button
                     onClick={() => {
                        setShowCopyMenu((prev) => !prev);
                        setCopyMessage(null);
                     }}
                     className="flex items-center gap-1.5 rounded border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                     <Copy className="h-4 w-4" />
                     Copy week
                  </button>

                  {showCopyMenu && (
                     <div className="absolute right-0 z-30 mt-2 w-72 rounded border border-gray-200 bg-white p-3 shadow-lg">
                        <p className="text-xs text-gray-500">
                           Copy {sessions.length} session(s) from{" "}
                           <span className="font-medium text-gray-700">
                              {formatWeekOption(rangeStart)}
                           </span>{" "}
                           into another week.
                        </p>

                        <div className="mt-2 flex gap-2">
                           <button
                              onClick={() => setTargetDate(toIsoDate(addDays(rangeStart, 7)))}
                              className="flex-1 rounded border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
                           >
                              Next week
                           </button>
                           <button
                              onClick={() => setTargetDate(toIsoDate(addDays(rangeStart, 14)))}
                              className="flex-1 rounded border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
                           >
                              In 2 weeks
                           </button>
                        </div>

                        <label className="mt-3 flex flex-col gap-1 text-sm">
                           Or choose a week
                           <select
                              className="rounded border border-gray-300 px-2 py-1.5"
                              value={toIsoDate(targetWeekStart)}
                              onChange={(e) => setTargetDate(e.target.value)}
                           >
                              {weekOptions.map((week) => (
                                 <option key={toIsoDate(week)} value={toIsoDate(week)}>
                                    {formatWeekOption(week)}
                                 </option>
                              ))}
                           </select>
                        </label>

                        <p className="mt-2 text-xs text-gray-500">
                           Target week:{" "}
                           <span className="font-medium text-gray-700">
                              {formatWeekOption(targetWeekStart)}
                           </span>
                        </p>

                        <button
                           onClick={handleCopyWeek}
                           disabled={copying || sessions.length === 0 || isSameWeek}
                           className="mt-3 w-full rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                           {copying
                              ? "Copying…"
                              : isSameWeek
                                ? "Choose a different week"
                                : `Copy ${sessions.length} session(s)`}
                        </button>
                        {copyMessage && (
                           <p className="mt-2 text-xs text-gray-500">{copyMessage}</p>
                        )}
                     </div>
                  )}
               </div>

               <button
                  onClick={openCreate}
                  className="flex items-center gap-1.5 rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
               >
                  <Plus className="h-4 w-4" />
                  New session
               </button>
            </div>
         </div>

         {error && (
            <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
               {error}
            </div>
         )}

         <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            {loading ? (
               <p className="text-sm text-gray-400">Loading calendar…</p>
            ) : (
               <div className="min-w-0 flex-1">
                  <AdminCalendarGrid
                     weekDays={weekDays}
                     timeRows={timeRows}
                     positionedSessions={positionedSessions}
                     onSelectSession={openEdit}
                     onDropSession={dropSession}
                     onDeleteSession={setPendingDeleteSession}
                     onDuplicateSession={handleDuplicateSession}
                  />
               </div>
            )}

            <UpcomingSpecialSessions />
         </div>

         {showPanel && (
            <SessionDetailPanel
               key={selectedSession?.id ?? "new"}
               session={selectedSession}
               onClose={closePanel}
               onSaved={handleSaved}
               onBookingsChanged={handleBookingsChanged}
               onDeleted={handleDeleted}
            />
         )}

         {pendingDeleteSession && (
            <ConfirmDialog
               title="Delete session"
               message={`Delete "${pendingDeleteSession.title}"? This cannot be undone.${cascadeWarning}`}
               detail={formatSessionDateRange(
                  pendingDeleteSession.startTime,
                  pendingDeleteSession.endTime,
                  dateLocale(i18n.language),
               )}
               onCancel={() => setPendingDeleteSession(null)}
               onConfirm={() => {
                  handleDeleteSession(pendingDeleteSession);
                  setPendingDeleteSession(null);
               }}
            />
         )}
      </div>
   );
}
