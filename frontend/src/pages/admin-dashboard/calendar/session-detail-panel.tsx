import { Fragment, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { bookingSessionApi } from "../../booking/booking-api";
import ConfirmDialog from "../components/confirm-dialog";
import { formatSessionDateRange } from "../../../utils/util-functions";
import type {
   SessionCreateRequest,
   SessionUpdateRequest,
   SessionBookingDetail,
} from "../../booking/booking-dto";
import type { SessionCalendarEntry } from "../../booking/models/session-calendar-entry";
import type { SessionType } from "../../booking/models/session-types";

type Props = {
   session: SessionCalendarEntry | null;
   onClose: () => void;
   onSaved: (session: SessionCalendarEntry) => void;
   onDeleted: (id: string) => void;
};

function getUpcomingMonday(): string {
   const date = new Date();
   const day = date.getDay();
   const diff = day === 0 ? 1 : day === 1 ? 0 : 8 - day;
   date.setDate(date.getDate() + diff);
   return toIsoDate(date);
}

function addDaysIso(isoDate: string, days: number): string {
   const date = new Date(`${isoDate}T00:00:00`);
   date.setDate(date.getDate() + days);
   return toIsoDate(date);
}

function toIsoDate(date: Date): string {
   const year = date.getFullYear();
   const month = String(date.getMonth() + 1).padStart(2, "0");
   const day = String(date.getDate()).padStart(2, "0");
   return `${year}-${month}-${day}`;
}

function getNextFullHour(): string {
   const date = new Date();
   date.setMinutes(0, 0, 0);
   date.setHours(date.getHours() + 1);
   const hours = String(date.getHours()).padStart(2, "0");
   return `${toIsoDate(date)}T${hours}:00`;
}

const DEFAULT_CAPACITY = 12;

function formatWeekLabel(weekStart: string): string {
   const start = new Date(`${weekStart}T00:00:00`);
   const end = new Date(`${addDaysIso(weekStart, 4)}T00:00:00`);
   const format = (date: Date) => date.toLocaleDateString(undefined, { day: "2-digit", month: "2-digit" });
   return `${format(start)} – ${format(end)}`;
}

const WEEK_OPTION_COUNT = 16;

export default function SessionDetailPanel({ session, onClose, onSaved, onDeleted }: Props) {
   const isEdit = session !== null;

   const [title, setTitle] = useState(session?.title ?? "");
   const [sessionType, setSessionType] = useState<SessionType>(session?.sessionType ?? "SESSION");
   const [weekStart, setWeekStart] = useState(() =>
      session?.sessionType === "CAMP" ? toIsoDate(new Date(session.startTime)) : getUpcomingMonday(),
   );
   const [startTime, setStartTime] = useState(session?.startTime.slice(0, 16) ?? getNextFullHour());
   const [endTime, setEndTime] = useState(session?.endTime.slice(0, 16) ?? "");
   const [capacity, setCapacity] = useState(session?.capacity ?? DEFAULT_CAPACITY);
   const [status, setStatus] = useState(session?.status ?? "ACTIVE");
   const [isPublic, setIsPublic] = useState(session?.isPublic ?? true);
   const [saving, setSaving] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const [bookings, setBookings] = useState<SessionBookingDetail[]>([]);
   const [bookingsLoading, setBookingsLoading] = useState(false);

   useEffect(() => {
      if (!session) return;
      let active = true;

      async function load() {
         setBookingsLoading(true);
         try {
            const data = await bookingSessionApi.getSessionBookings(session!.id);
            if (active) setBookings(data);
         } catch {
            if (active) setBookings([]);
         } finally {
            if (active) setBookingsLoading(false);
         }
      }

      load();

      return () => {
         active = false;
      };
   }, [session]);

   const isCamp = sessionType === "CAMP";

   const weekOptions = useMemo(() => {
      const options: string[] = [];
      let monday = getUpcomingMonday();
      for (let i = 0; i < WEEK_OPTION_COUNT; i++) {
         options.push(monday);
         monday = addDaysIso(monday, 7);
      }
      if (!options.includes(weekStart)) {
         options.unshift(weekStart);
      }
      return options;
   }, [weekStart]);

   async function handleSave() {
      setError(null);

      const resolvedStart = isCamp ? `${weekStart}T09:00:00` : `${startTime}:00`;
      const resolvedEnd = isCamp ? `${addDaysIso(weekStart, 4)}T13:00:00` : endTime ? `${endTime}:00` : undefined;

      setSaving(true);
      try {
         if (isEdit) {
            const request: SessionUpdateRequest = {
               title,
               sessionType,
               startTime: resolvedStart,
               endTime: resolvedEnd,
               capacity,
               bookedCount: session.bookedCount,
               status: status as SessionUpdateRequest["status"],
               isPublic,
            };
            const updated = await bookingSessionApi.update(session.id, request);
            onSaved(updated);
         } else {
            const request: SessionCreateRequest = {
               title,
               sessionType,
               startTime: resolvedStart,
               endTime: resolvedEnd,
               capacity,
               isPublic,
            };
            const created = await bookingSessionApi.create(request);
            onSaved(created);
         }
      } catch (err) {
         setError(err instanceof Error ? err.message : "Failed to save session.");
      } finally {
         setSaving(false);
      }
   }

   const [confirmingDelete, setConfirmingDelete] = useState(false);

   async function handleDelete() {
      if (!session) return;

      setSaving(true);
      setError(null);
      try {
         await bookingSessionApi.remove(session.id);
         onDeleted(session.id);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Failed to delete session.");
         setSaving(false);
      }
   }

   return (
      <Fragment>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
         <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
               <h2 className="text-lg font-semibold">{isEdit ? "Edit session" : "New session"}</h2>
               <button onClick={onClose} className="rounded p-1 hover:bg-gray-100">
                  <X className="h-5 w-5" />
               </button>
            </div>

            {error && (
               <div className="mb-3 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
               </div>
            )}

            <div className="flex flex-col gap-3">
               <label className="flex flex-col gap-1 text-sm">
                  Title
                  <input
                     className="rounded border border-gray-300 px-2 py-1.5"
                     value={title}
                     onChange={(e) => setTitle(e.target.value)}
                  />
               </label>

               <label className="flex flex-col gap-1 text-sm">
                  Type
                  <select
                     className="rounded border border-gray-300 px-2 py-1.5"
                     value={sessionType}
                     onChange={(e) => setSessionType(e.target.value as SessionType)}
                  >
                     <option value="SESSION">Session</option>
                     <option value="RENTAL">Lift Rental</option>
                     <option value="CAMP">Camp</option>
                  </select>
               </label>

               {isCamp ? (
                  <label className="flex flex-col gap-1 text-sm">
                     Week
                     <select
                        className="rounded border border-gray-300 px-2 py-1.5"
                        value={weekStart}
                        onChange={(e) => setWeekStart(e.target.value)}
                     >
                        {weekOptions.map((week) => (
                           <option key={week} value={week}>
                              {formatWeekLabel(week)}
                           </option>
                        ))}
                     </select>
                  </label>
               ) : (
                  <>
                     <label className="flex flex-col gap-1 text-sm">
                        Start
                        <input
                           type="datetime-local"
                           className="rounded border border-gray-300 px-2 py-1.5"
                           value={startTime}
                           onChange={(e) => setStartTime(e.target.value)}
                        />
                     </label>
                     <label className="flex flex-col gap-1 text-sm">
                        End (optional — defaults to 2 hours after start)
                        <input
                           type="datetime-local"
                           className="rounded border border-gray-300 px-2 py-1.5"
                           value={endTime}
                           onChange={(e) => setEndTime(e.target.value)}
                        />
                     </label>
                  </>
               )}

               <label className="flex flex-col gap-1 text-sm">
                  Open slots
                  <input
                     type="number"
                     min={1}
                     className="rounded border border-gray-300 px-2 py-1.5"
                     value={capacity}
                     onChange={(e) => setCapacity(Number(e.target.value))}
                  />
               </label>

               {isEdit && (
                  <label className="flex flex-col gap-1 text-sm">
                     Status
                     <select
                        className="rounded border border-gray-300 px-2 py-1.5"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as typeof status)}
                     >
                        <option value="ACTIVE">Active</option>
                        <option value="FULL">Full</option>
                        <option value="CANCELLED">Cancelled</option>
                        <option value="COMPLETED">Completed</option>
                     </select>
                  </label>
               )}

               <label className="flex items-center gap-2 text-sm">
                  <input
                     type="checkbox"
                     checked={isPublic}
                     onChange={(e) => setIsPublic(e.target.checked)}
                  />
                  Public
               </label>
            </div>

            <div className="mt-4 flex gap-2">
               <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
               >
                  Save
               </button>
               {isEdit && (
                  <button
                     onClick={() => setConfirmingDelete(true)}
                     disabled={saving}
                     className="rounded bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                     Delete
                  </button>
               )}
            </div>

            {isEdit && (
               <div className="mt-6">
                  <h3 className="mb-2 text-sm font-semibold text-gray-700">
                     Bookings ({bookings.length})
                  </h3>
                  {bookingsLoading ? (
                     <p className="text-sm text-gray-400">Loading bookings…</p>
                  ) : bookings.length === 0 ? (
                     <p className="text-sm text-gray-400">No bookings yet.</p>
                  ) : (
                     <ul className="flex flex-col gap-2">
                        {bookings.map((booking) => (
                           <li
                              key={booking.bookingId}
                              className="rounded border border-gray-200 px-3 py-2 text-sm"
                           >
                              <div className="flex items-center justify-between">
                                 <span className="font-medium">{booking.contactName}</span>
                                 <span className="text-xs text-gray-400">{booking.status}</span>
                              </div>
                              <div className="text-xs text-gray-500">{booking.contactPhone}</div>
                              <div className="text-xs text-gray-500">
                                 Party of {booking.partySize}
                                 {booking.exclusive ? " · exclusive" : ""}
                                 {booking.liftPreference ? ` · ${booking.liftPreference}` : ""}
                              </div>
                              {booking.tickets.length > 0 && (
                                 <ul className="mt-1 flex flex-col gap-0.5 text-xs text-gray-500">
                                    {booking.tickets.map((ticket) => (
                                       <li key={ticket.ticketNumber}>
                                          #{ticket.ticketNumber} {ticket.ticketType} —{" "}
                                          {ticket.boardChoice}
                                          {ticket.wetsuit ? ", wetsuit" : ""}
                                          {ticket.coaching ? ", coaching" : ""}
                                          {ticket.foil ? ", foil" : ""}
                                       </li>
                                    ))}
                                 </ul>
                              )}
                           </li>
                        ))}
                     </ul>
                  )}
               </div>
            )}
         </div>
      </div>

      {confirmingDelete && session && (
         <ConfirmDialog
            title="Delete session"
            message={`Delete "${session.title}"? This cannot be undone.`}
            detail={formatSessionDateRange(session.startTime, session.endTime)}
            onCancel={() => setConfirmingDelete(false)}
            onConfirm={() => {
               setConfirmingDelete(false);
               handleDelete();
            }}
         />
      )}
      </Fragment>
   );
}
