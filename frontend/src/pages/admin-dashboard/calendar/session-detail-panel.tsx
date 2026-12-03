import { Fragment, useEffect, useMemo, useState } from "react";
import { bookingSessionApi } from "../../booking/booking-api";
import ConfirmDialog from "../components/confirm-dialog";
import { AdminSidePanel } from "../components/admin-side-panel";
import { AdminSelectField, AdminTextField } from "../components/admin-form-fields";
import { addDays, dateLocale, formatSessionDateRange, toIsoDate } from "../../../utils/util-functions";
import i18n from "../../../utils/i18n";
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
   /** Session refreshed after a booking change; the panel stays open. */
   onBookingsChanged: (session: SessionCalendarEntry) => void;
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
   return toIsoDate(addDays(new Date(`${isoDate}T00:00:00`), days));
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
   const format = (date: Date) => date.toLocaleDateString(dateLocale(i18n.language), { day: "2-digit", month: "2-digit" });
   return `${format(start)} – ${format(end)}`;
}

const WEEK_OPTION_COUNT = 16;

export default function SessionDetailPanel({ session, onClose, onSaved, onBookingsChanged, onDeleted }: Props) {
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

   const [cancelTarget, setCancelTarget] = useState<SessionBookingDetail | null>(null);
   const [confirmingSave, setConfirmingSave] = useState(false);
   const [bookingsFailed, setBookingsFailed] = useState(false);
   const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;

   useEffect(() => {
      if (!session) return;
      let active = true;

      async function load() {
         setBookingsLoading(true);
         setBookingsFailed(false);
         try {
            const data = await bookingSessionApi.getSessionBookings(session!.id);
            if (active) setBookings(data);
         } catch {
            if (active) {
               setBookings([]);
               setBookingsFailed(true);
            }
         } finally {
            if (active) setBookingsLoading(false);
         }
      }

      load();

      return () => {
         active = false;
      };
   }, [session]);

   async function handleCancelBooking() {
      if (!session || !cancelTarget) return;
      const target = cancelTarget;
      setCancelTarget(null);
      setError(null);
      try {
         await bookingSessionApi.cancelSessionBooking(session.id, target.bookingId);
      } catch (err) {
         setError(err instanceof Error ? err.message : "Failed to cancel booking.");
         return;
      }
      // The cancel succeeded; a failing refresh must not look like a failed cancel. The session update reloads the bookings.
      try {
         onBookingsChanged(await bookingSessionApi.findById(session.id));
      } catch {
         /* leave as is */
      }
   }

   // Unknown count (bookings fetch failed) falls back to a generic warning.
   const unknownBookings = bookingsFailed && (session?.bookedCount ?? 0) > 0;
   const cascadeWarning =
      confirmedCount > 0
         ? ` All ${confirmedCount} bookings will be cancelled and the customers notified.`
         : unknownBookings
           ? " All bookings of this session will be cancelled and the customers notified."
           : "";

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
               // bookedCount omitted and status only when changed: the backend keeps current values, so a stale panel cannot overwrite them.
               status: status !== session.status ? (status as SessionUpdateRequest["status"]) : undefined,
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
      <AdminSidePanel
         title={isEdit ? "Edit session" : "New session"}
         onClose={onClose}
         widthClass="max-w-md"
      >
            {error && (
               <div className="mb-3 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
               </div>
            )}

            <div className="flex flex-col gap-3">
               <AdminTextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />

               <AdminSelectField
                  label="Type"
                  value={sessionType}
                  onChange={setSessionType}
                  options={[
                     { value: "SESSION", label: "Session" },
                     { value: "RENTAL", label: "Lift Rental" },
                     { value: "CAMP", label: "Camp" },
                  ]}
               />

               {isCamp ? (
                  <AdminSelectField
                     label="Week"
                     value={weekStart}
                     onChange={setWeekStart}
                     options={weekOptions.map((week) => ({ value: week, label: formatWeekLabel(week) }))}
                  />
               ) : (
                  <>
                     <AdminTextField
                        label="Start"
                        type="datetime-local"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                     />
                     <AdminTextField
                        label="End (optional — defaults to 2 hours after start)"
                        type="datetime-local"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                     />
                  </>
               )}

               <AdminTextField
                  label="Open slots"
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
               />

               {isEdit && (
                  <AdminSelectField
                     label="Status"
                     value={status}
                     onChange={setStatus}
                     options={[
                        { value: "ACTIVE", label: "Active" },
                        { value: "FULL", label: "Full" },
                        { value: "CANCELLED", label: "Cancelled" },
                        { value: "COMPLETED", label: "Completed" },
                     ]}
                  />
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
                  onClick={() => {
                     if (isEdit && status === "CANCELLED" && session.status !== "CANCELLED" && cascadeWarning) {
                        setConfirmingSave(true);
                     } else {
                        handleSave();
                     }
                  }}
                  disabled={saving || (bookingsLoading && status === "CANCELLED")}
                  className="flex-1 rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
               >
                  Save
               </button>
               {isEdit && (
                  <button
                     onClick={() => setConfirmingDelete(true)}
                     disabled={saving || bookingsLoading}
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
                                 {booking.status === "CANCELLED" ? (
                                    <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                                       Cancelled
                                    </span>
                                 ) : (
                                    <span className="text-xs text-gray-400">{booking.status}</span>
                                 )}
                              </div>
                              <div className="text-xs text-gray-500">{booking.contactPhone}</div>
                              <div className="text-xs text-gray-500">
                                 Party of {booking.partySize}
                                 {booking.exclusive ? " · exclusive" : ""}
                                 {booking.liftPreference ? ` · ${booking.liftPreference}` : ""}
                              </div>
                              {booking.status === "CONFIRMED" && (
                                 <button
                                    onClick={() => setCancelTarget(booking)}
                                    aria-label={`Cancel booking of ${booking.contactName}`}
                                    className="mt-1 rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                                 >
                                    Cancel
                                 </button>
                              )}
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
      </AdminSidePanel>

      {confirmingDelete && session && (
         <ConfirmDialog
            title="Delete session"
            message={`Delete "${session.title}"? This cannot be undone.${cascadeWarning}`}
            detail={formatSessionDateRange(session.startTime, session.endTime, dateLocale(i18n.language))}
            onCancel={() => setConfirmingDelete(false)}
            onConfirm={() => {
               setConfirmingDelete(false);
               handleDelete();
            }}
         />
      )}

      {confirmingSave && (
         <ConfirmDialog
            title="Cancel session"
            confirmLabel="Cancel session"
            cancelLabel="Keep"
            message={`Save "${title}" with status Cancelled?${cascadeWarning}`}
            onCancel={() => setConfirmingSave(false)}
            onConfirm={() => {
               setConfirmingSave(false);
               handleSave();
            }}
         />
      )}

      {cancelTarget && (
         <ConfirmDialog
            title="Cancel booking"
            confirmLabel="Cancel booking"
            cancelLabel="Back"
            message={`Cancel the booking of ${cancelTarget.contactName}? The customer is notified.`}
            onCancel={() => setCancelTarget(null)}
            onConfirm={handleCancelBooking}
         />
      )}
      </Fragment>
   );
}
