import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { Button, Badge, Card, EmptyState, Skeleton } from "../../components/ui";
import { bookingSessionApi } from "../booking/booking-api";
import type { BookingHistoryEntry } from "../booking/booking-dto";
import { sessionTypeToFilter } from "../booking/calendar/use-calendar-data";
import { SectionError } from "./section-status";
import { dateLocale as getDateLocale } from "../../utils/util-functions";
import { getErrorMessage } from "../../utils/error-message";

export function BookingHistory() {
   const { t, i18n } = useTranslation();
   const dateLocale = getDateLocale(i18n.language);
   const [bookings, setBookings] = useState<BookingHistoryEntry[]>([]);
   const [loading, setLoading] = useState(true);
   const [failed, setFailed] = useState(false);

   const [confirmingId, setConfirmingId] = useState<string | null>(null);
   const [cancellingId, setCancellingId] = useState<string | null>(null);
   const [notice, setNotice] = useState<{
      text: string;
      error: boolean;
   } | null>(null);

   function load() {
      return bookingSessionApi
         .getMyBookings()
         .then(setBookings)
         .catch(() => setFailed(true))
         .finally(() => setLoading(false));
   }

   useEffect(() => {
      load();
   }, []);

   // The confirm UI that held focus disappears when it closes: after "keep" or a failed cancel focus goes back to the
   // cancel button; after a successful cancel the entry is gone, so the success notice gets focus instead.
   const refocusId = useRef<string | null>(null);
   const noticeRef = useRef<HTMLParagraphElement>(null);
   const focusNoticeNext = useRef(false);
   useEffect(() => {
      if (confirmingId !== null) return;
      if (focusNoticeNext.current) {
         noticeRef.current?.focus();
         focusNoticeNext.current = false;
      } else if (refocusId.current !== null) {
         document.querySelector<HTMLElement>(`[data-cancel-btn="${refocusId.current}"]`)?.focus();
      }
      refocusId.current = null;
   }, [confirmingId]);

   async function handleCancel(bookingId: string) {
      setCancellingId(bookingId);
      setNotice(null);
      try {
         await bookingSessionApi.cancelMyBooking(bookingId);
         setNotice({ text: t("account.bookings.cancelSuccess"), error: false });
         await load();
         focusNoticeNext.current = true;
      } catch (err) {
         setNotice({
            text: getErrorMessage(err, t("account.bookings.cancelFailed")),
            error: true,
         });
         refocusId.current = bookingId;
      } finally {
         setCancellingId(null);
         setConfirmingId(null);
      }
   }

   const now = new Date();
   const start = (b: BookingHistoryEntry) => new Date(b.startTime as string).getTime();
   // Upcoming = future start or no fixed date (product orders, listed last); past = started already.
   const dated = (b: BookingHistoryEntry) => b.startTime !== null && b.startTime !== undefined && b.startTime !== "";
   const isPastEntry = (b: BookingHistoryEntry) => dated(b) && new Date(b.startTime as string) < now;
   const upcoming = bookings
      .filter((b) => !isPastEntry(b))
      // `|| 0` turns Infinity - Infinity (NaN, both undated) into 0 so undated entries keep their order.
      .sort((a, b) => (dated(a) ? start(a) : Infinity) - (dated(b) ? start(b) : Infinity) || 0);
   const past = bookings.filter(isPastEntry).sort((a, b) => start(b) - start(a));

   function renderBooking(booking: BookingHistoryEntry) {
      const isPast = dated(booking) ? isPastEntry(booking) : null;
      const typeLabel =
         booking.sessionType === "PRIORITY"
            ? t("account.bookings.priorityLabel")
            : sessionTypeToFilter[booking.sessionType]
              ? t(sessionTypeToFilter[booking.sessionType])
              : booking.sessionType;
      const startDate = booking.startTime ? new Date(booking.startTime) : null;
      const badges = (
         <>
            {isPast === null && <Badge>{t("account.bookings.noFixedDate")}</Badge>}
            {booking.status === "CONFIRMED" ? (
               <Badge variant="status" status="free">
                  {t("account.bookings.statusConfirmed")}
               </Badge>
            ) : (
               <Badge variant="status" status="cancelled">
                  {booking.status === "CANCELLED" ? t("account.bookings.statusCancelled") : booking.status}
               </Badge>
            )}
         </>
      );
      return (
         <li key={booking.bookingId} className="border-(length:--frame) border-line bg-card p-4">
            <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5 sm:flex-nowrap">
               {startDate && (
                  <div
                     className="flex w-14 shrink-0 flex-col items-center border-(length:--frame) border-line bg-secondary py-1.5 text-foreground"
                     aria-hidden="true"
                  >
                     <span className="font-display text-2xl leading-none tabular-nums">
                        {startDate.toLocaleDateString(dateLocale, { day: "2-digit" })}
                     </span>
                     <span className="text-xs font-bold uppercase">
                        {startDate.toLocaleDateString(dateLocale, { month: "short" })}
                     </span>
                  </div>
               )}
               <div className="min-w-0 flex-1">
                  <p className="font-display text-base text-foreground">{booking.title}</p>
                  <p className="text-xs text-muted-foreground">{typeLabel}</p>
               </div>
               {/* Below sm the badges wrap onto their own row, indented under the title (date block = 3.5rem + gap). */}
               <div
                  className={`order-last flex basis-full flex-wrap gap-1 sm:order-none sm:basis-auto sm:shrink-0 sm:flex-col sm:items-end sm:pl-0 ${
                     startDate ? "pl-[4.25rem]" : ""
                  }`}
               >
                  {badges}
               </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
               {startDate && booking.endTime && (
                  <span className="flex items-center gap-1 tabular-nums">
                     <CalendarDays className="h-3.5 w-3.5" />
                     {startDate.toLocaleDateString(dateLocale, {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                     })}
                     {" · "}
                     {startDate.toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" })}
                     {" – "}
                     {new Date(booking.endTime).toLocaleTimeString(dateLocale, {
                        hour: "2-digit",
                        minute: "2-digit",
                     })}
                  </span>
               )}
               {booking.location && (
                  <span className="flex items-center gap-1">
                     <MapPin className="h-3.5 w-3.5" />
                     {booking.location}
                  </span>
               )}
               <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {booking.partySize}
               </span>
            </div>
            {booking.cancellableUntil ? (
               <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                  <span>
                     {t("account.bookings.cancelFreeUntil", {
                        date: `${new Date(
                           booking.cancellableUntil,
                        ).toLocaleDateString(dateLocale, {
                           day: "2-digit",
                           month: "long",
                           year: "numeric",
                        })}, ${new Date(
                           booking.cancellableUntil,
                        ).toLocaleTimeString(dateLocale, {
                           hour: "2-digit",
                           minute: "2-digit",
                        })}`,
                     })}
                  </span>
                  {confirmingId === booking.bookingId ? (
                     <span className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-foreground">
                           {t("account.bookings.cancelConfirm")}
                        </span>
                        <Button
                           type="button"
                           variant="primary"
                           size="sm"
                           disabled={cancellingId !== null}
                           onClick={() =>
                              handleCancel(booking.bookingId)
                           }
                        >
                           {t("account.bookings.cancelConfirmYes")}
                        </Button>
                        <Button
                           type="button"
                           variant="outline"
                           size="sm"
                           disabled={cancellingId !== null}
                           autoFocus
                           onClick={() => {
                              setConfirmingId(null);
                              refocusId.current = booking.bookingId;
                           }}
                        >
                           {t("account.bookings.cancelKeep")}
                        </Button>
                     </span>
                  ) : (
                     <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        data-cancel-btn={booking.bookingId}
                        onClick={() =>
                           setConfirmingId(booking.bookingId)
                        }
                     >
                        {t("account.bookings.cancel")}
                     </Button>
                  )}
               </div>
            ) : (
               booking.status === "CONFIRMED" &&
               booking.sessionId &&
               isPast === false && (
                  <p className="mt-3 text-xs text-muted-foreground">
                     {t("account.bookings.cancelByPhone", {
                        phone: t("footer.address.phone"),
                     })}
                  </p>
               )
            )}
         </li>
      );
   }

   const heading = "mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground";
   return (
      <Card className="p-6">
         <h2 className="section-heading-sm mb-4">{t("account.bookings.title")}</h2>

         {notice && (
            <p
               ref={noticeRef}
               tabIndex={-1}
               role={notice.error ? "alert" : "status"}
               className={`mb-3 text-sm ${notice.error ? "text-destructive" : "text-status-free-fg"}`}
            >
               {notice.text}
            </p>
         )}

         {loading ? (
            <div role="status" aria-busy="true" className="space-y-3">
               <span className="sr-only">{t("auth.loading")}</span>
               <Skeleton className="h-24 w-full" />
               <Skeleton className="h-24 w-full" />
            </div>
         ) : failed ? (
            <SectionError />
         ) : bookings.length === 0 ? (
            <EmptyState
               icon={<CalendarDays className="h-7 w-7" />}
               title={t("account.bookings.emptyTitle")}
               text={t("account.bookings.empty")}
               action={
                  <Button href="/booking-calendar" variant="primary">
                     {t("account.bookings.bookSession")}
                  </Button>
               }
            />
         ) : (
            <div className="space-y-5">
               {upcoming.length > 0 && (
                  <section>
                     <h3 className={heading}>{t("account.bookings.upcoming")}</h3>
                     <ul className="space-y-3">{upcoming.map(renderBooking)}</ul>
                  </section>
               )}
               {past.length > 0 && (
                  <section>
                     <h3 className={heading}>{t("account.bookings.past")}</h3>
                     <ul className="space-y-3">{past.map(renderBooking)}</ul>
                  </section>
               )}
            </div>
         )}
      </Card>
   );
}
