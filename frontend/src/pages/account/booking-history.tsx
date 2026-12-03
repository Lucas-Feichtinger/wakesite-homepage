import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { Button, Badge, Card } from "../../components/ui";
import { bookingSessionApi } from "../booking/booking-api";
import type { BookingHistoryEntry } from "../booking/booking-dto";
import { sessionTypeToFilter } from "../booking/calendar/use-calendar-data";
import { SectionError, SectionSpinner } from "./section-status";
import { dateLocale as getDateLocale } from "../../utils/util-functions";

export function BookingHistory() {
   const { t, i18n } = useTranslation();
   const dateLocale = getDateLocale(i18n.language);
   const [bookings, setBookings] = useState<BookingHistoryEntry[]>([]);
   const [loading, setLoading] = useState(true);
   const [failed, setFailed] = useState(false);

   useEffect(() => {
      bookingSessionApi
         .getMyBookings()
         .then(setBookings)
         .catch(() => setFailed(true))
         .finally(() => setLoading(false));
   }, []);

   return (
      <Card className="bg-white p-6">
         <h2 className="section-heading-sm mb-4">
            {t("account.bookings.title")}
         </h2>

         {loading ? (
            <SectionSpinner />
         ) : failed ? (
            <SectionError />
         ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center text-center gap-3 py-8">
               <CalendarDays className="w-8 h-8 text-muted-foreground" />
               <p className="text-muted-foreground text-sm max-w-xs">
                  {t("account.bookings.empty")}
               </p>
               <Button
                  href="/booking-calendar"
                  variant="primary"
                  rounded="xl"
                  className="text-sm px-6 py-3 mt-2"
               >
                  {t("account.bookings.bookSession")}
               </Button>
            </div>
         ) : (
            <div className="space-y-3">
               {bookings.map((booking) => {
                  const isPast = booking.startTime
                     ? new Date(booking.startTime) < new Date()
                     : null;
                  const typeLabel =
                     booking.sessionType === "PRIORITY"
                        ? t("account.bookings.priorityLabel")
                        : sessionTypeToFilter[booking.sessionType]
                          ? t(sessionTypeToFilter[booking.sessionType])
                          : booking.sessionType;
                  return (
                     <div
                        key={booking.bookingId}
                        className="border border-border rounded-xl p-4"
                     >
                        <div className="flex items-start justify-between gap-3 mb-2">
                           <div>
                              <p className="font-bold text-sm text-foreground">
                                 {booking.title}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                 {typeLabel}
                              </p>
                           </div>
                           <div className="flex flex-col items-end gap-1 shrink-0">
                              <Badge
                                 className={`px-2.5 py-1 ${
                                    isPast === false
                                       ? "bg-primary/10 text-primary"
                                       : "bg-secondary text-muted-foreground"
                                 }`}
                              >
                                 {isPast === null
                                    ? t("account.bookings.noFixedDate")
                                    : isPast
                                      ? t("account.bookings.past")
                                      : t("account.bookings.upcoming")}
                              </Badge>
                              {booking.status !== "CONFIRMED" && (
                                 <Badge className="px-2.5 py-1 bg-red-100 text-red-700">
                                    {booking.status === "CANCELLED"
                                       ? t("account.bookings.statusCancelled")
                                       : booking.status}
                                 </Badge>
                              )}
                           </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                           {booking.startTime && booking.endTime && (
                              <span className="flex items-center gap-1">
                                 <CalendarDays className="w-3.5 h-3.5" />
                                 {new Date(
                                    booking.startTime,
                                 ).toLocaleDateString(dateLocale, {
                                    day: "2-digit",
                                    month: "long",
                                    year: "numeric",
                                 })}
                                 {" · "}
                                 {new Date(
                                    booking.startTime,
                                 ).toLocaleTimeString(dateLocale, {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                 })}
                                 {" – "}
                                 {new Date(booking.endTime).toLocaleTimeString(
                                    dateLocale,
                                    { hour: "2-digit", minute: "2-digit" },
                                 )}
                              </span>
                           )}
                           {booking.location && (
                              <span className="flex items-center gap-1">
                                 <MapPin className="w-3.5 h-3.5" />
                                 {booking.location}
                              </span>
                           )}
                           <span className="flex items-center gap-1">
                              <Users className="w-3.5 h-3.5" />
                              {booking.partySize}
                           </span>
                        </div>
                     </div>
                  );
               })}
            </div>
         )}
      </Card>
   );
}
