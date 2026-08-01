import { useParams } from "react-router-dom";
import { bookingSessionApi } from "../booking-api";
import { useEffect, useState } from "react";
import type { SessionCalendarEntry } from "../models/session-calendar-entry";
import { useAuth } from "../../authentication/auth-context";
import { Waves } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { Card, Container } from "../../../components/ui";
import { AuthRequiredCard } from "./auth-required-card";
import { BookingConfirmation } from "./booking-confirmation";
import { BookingInfoCard } from "./booking-info-card";
import { BookingPricePreview } from "./booking-price-preview";
import { CheckoutHero } from "./checkout-hero";
import { TicketCountStepper } from "./ticket-count-stepper";
import { useContactInfo } from "../use-contact-info";
import { buildTicketRequests, useEquipmentPool } from "../use-equipment-pool";
import type { AppliedCoupon } from "./coupon-code-field";
import { sessionTypeToFilter } from "../calendar/use-calendar-data";
import { parseEuroAmount, formatEuroAmount } from "../../../utils/currency";

const MAX_TICKETS = 12;

function durationLabel(startTime: string, endTime: string, t: TFunction) {
   const minutes =
      (new Date(endTime).getTime() - new Date(startTime).getTime()) / 60000;
   if (minutes <= 0) return undefined;
   if (minutes % 60 === 0) {
      return t("booking.detailsPage.durationHours", { count: minutes / 60 });
   }
   return t("booking.detailsPage.durationMinutes", { count: minutes });
}

export default function BookingDetailsPage() {
   const { sessionId } = useParams<{ sessionId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { t, i18n } = useTranslation();
   const dateLocale = i18n.language.startsWith("de") ? "de-AT" : "en-US";
   const [session, setSession] = useState<SessionCalendarEntry | null>(null);
   const [loading, setLoading] = useState(true);

   const maxTickets = session
      ? Math.max(
           1,
           Math.min(MAX_TICKETS, session.capacity - session.bookedCount),
        )
      : MAX_TICKETS;
   const {
      pool,
      ownBoardCount,
      adultCount,
      setTicketCount,
      adjustChildCount,
      adjustBoard,
      adjustOwnBoard,
      adjustWetsuit,
   } = useEquipmentPool(maxTickets);
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState("");
   const [confirmed, setConfirmed] = useState(false);
   const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
      null,
   );
   const [couponAmounts, setCouponAmounts] = useState({
      ticketAmount: 0,
      orderTotal: 0,
   });

   useEffect(() => {
      if (sessionId == null) return;

      const id = sessionId;
      let active = true;

      async function load() {
         setLoading(true);
         try {
            const data = await bookingSessionApi.findById(id);
            if (active) setSession(data);
         } finally {
            if (active) setLoading(false);
         }
      }

      load();

      return () => {
         active = false;
      };
   }, [sessionId]);

   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      if (!sessionId) return;

      setSubmitting(true);
      setError("");

      try {
         const updated = await bookingSessionApi.book(sessionId, {
            contactName,
            contactPhone,
            exclusive: false,
            tickets: buildTicketRequests(pool, ownBoardCount),
            couponCode: appliedCoupon?.code,
            ticketAmount: appliedCoupon ? couponAmounts.ticketAmount : undefined,
            orderTotal: appliedCoupon ? couponAmounts.orderTotal : undefined,
         });
         setSession(updated);
         setConfirmed(true);
      } catch (err) {
         setError(
            err instanceof Error ? err.message : t("booking.detailsPage.bookingFailed"),
         );
      } finally {
         setSubmitting(false);
      }
   }

   if (loading) {
      return (
         <main className="min-h-screen pt-16 bg-background flex items-center justify-center text-sm text-muted-foreground">
            {t("booking.detailsPage.loading")}
         </main>
      );
   }

   if (!session) {
      return (
         <main className="min-h-screen pt-16 bg-background flex items-center justify-center text-sm text-muted-foreground">
            {t("booking.detailsPage.notFound")}
         </main>
      );
   }

   const isBookable =
      session.status === "ACTIVE" && session.bookedCount < session.capacity;
   const showCheckout = isBookable && user && !confirmed;

   const adultPrice = parseEuroAmount(session.priceAdult);
   const childPrice = parseEuroAmount(session.priceChild);
   const childCount = pool.childCount;
   const pricingRows = [
      ...(adultCount > 0
         ? [
              {
                 label: t("booking.direct.adultCount", { count: adultCount }),
                 value: formatEuroAmount(adultPrice * adultCount),
              },
           ]
         : []),
      ...(childCount > 0
         ? [
              {
                 label: t("booking.direct.childCount", { count: childCount }),
                 value: formatEuroAmount(childPrice * childCount),
              },
           ]
         : []),
   ];
   const pricingTotal = adultPrice * adultCount + childPrice * childCount;

   return (
      <main
         className={`min-h-screen pt-16 bg-background ${showCheckout ? "pb-28 lg:pb-16" : "pb-16"}`}
      >
         <CheckoutHero
            step={t("booking.detailsPage.step")}
            title={session.title}
            subtitle={
               <>
                  <Waves className="w-4 h-4 shrink-0" />
                  {new Date(session.startTime).toLocaleString(dateLocale, {
                     dateStyle: "full",
                     timeStyle: "short",
                  })}
               </>
            }
            actions={
               isBookable && user && !confirmed ? (
                  <TicketCountStepper
                     count={pool.ticketCount}
                     max={maxTickets}
                     onChange={setTicketCount}
                  />
               ) : undefined
            }
         />

         <Container
            className={`${showCheckout ? "max-w-6xl" : "max-w-2xl"} mt-8 space-y-6`}
         >
            {confirmed ? (
               <BookingConfirmation
                  message={t("booking.detailsPage.confirmedMessage")}
                  rows={[
                     {
                        label: t("booking.detailsPage.date"),
                        value: new Date(session.startTime).toLocaleDateString(
                           dateLocale,
                           { day: "2-digit", month: "long", year: "numeric" },
                        ),
                     },
                     {
                        label: t("booking.detailsPage.time"),
                        value: `${new Date(session.startTime).toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" })} – ${new Date(session.endTime).toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" })}`,
                     },
                     {
                        label: t("booking.detailsPage.type"),
                        value: t("booking.detailsPage.sharedSessionType"),
                     },
                     {
                        label: t("booking.detailsPage.tickets"),
                        value:
                           pool.childCount > 0
                              ? t("booking.detailsPage.ticketsSplit", {
                                   adults: adultCount,
                                   children: pool.childCount,
                                })
                              : `${pool.ticketCount}`,
                     },
                     {
                        label: t("booking.detailsPage.contact"),
                        value: `${contactName} / ${contactPhone}`,
                     },
                  ]}
               />
            ) : !isBookable ? (
               <Card className="p-5">
                  <p className="text-sm text-muted-foreground">
                     {t("booking.detailsPage.notBookable")}
                  </p>
               </Card>
            ) : !user ? (
               <AuthRequiredCard
                  message={t("booking.detailsPage.authRequiredMessage")}
               />
            ) : (
               <BookingPricePreview
                  equipment={{
                     pool,
                     ownBoardCount,
                     adultCount,
                     adjustChildCount,
                     adjustBoard,
                     adjustOwnBoard,
                     adjustWetsuit,
                  }}
                  description={session.description}
                  sessionInfo={{
                     typeLabel: t(sessionTypeToFilter[session.sessionType]),
                     durationLabel: durationLabel(
                        session.startTime,
                        session.endTime,
                        t,
                     ),
                     spotsLeft: session.capacity - session.bookedCount,
                     capacity: session.capacity,
                     employees: session.assignedEmployees,
                  }}
                  pricing={{ rows: pricingRows, total: pricingTotal }}
                  submitting={submitting}
                  submitLabel={t("booking.detailsPage.confirmBooking")}
                  error={error}
                  onSubmit={handleSubmit}
                  onCouponApplied={(coupon, amounts) => {
                     setAppliedCoupon(coupon);
                     setCouponAmounts(amounts);
                  }}
               />
            )}

            <BookingInfoCard />
         </Container>
      </main>
   );
}
