import { useParams } from "react-router-dom";
import { bookingSessionApi } from "../booking-api";
import { useEffect, useState } from "react";
import type { SessionCalendarEntry } from "../models/session-calendar-entry";
import { useAuth } from "../../authentication/auth-context";
import { Waves } from "lucide-react";
import { Card, Container } from "../../../components/ui";
import { AuthRequiredCard } from "./auth-required-card";
import { BookingConfirmation } from "./booking-confirmation";
import { BookingPricePreview } from "./booking-price-preview";
import { CheckoutHero } from "./checkout-hero";
import { TicketCountStepper } from "./ticket-count-stepper";
import { useContactInfo } from "../use-contact-info";
import { buildTicketRequests, useEquipmentPool } from "../use-equipment-pool";
import type { AppliedCoupon } from "./coupon-code-field";

const MAX_TICKETS = 12;

export default function BookingDetailsPage() {
   const { sessionId } = useParams<{ sessionId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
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
      setTicketCount,
      setTicketType,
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
         setError(err instanceof Error ? err.message : "Booking failed.");
      } finally {
         setSubmitting(false);
      }
   }

   if (loading) {
      return (
         <main className="min-h-screen pt-16 bg-background flex items-center justify-center text-sm text-muted-foreground">
            Wird geladen...
         </main>
      );
   }

   if (!session) {
      return (
         <main className="min-h-screen pt-16 bg-background flex items-center justify-center text-sm text-muted-foreground">
            Session nicht gefunden.
         </main>
      );
   }

   const isBookable =
      session.status === "ACTIVE" && session.bookedCount < session.capacity;

   return (
      <main className="min-h-screen pt-16 pb-16 bg-background">
         <CheckoutHero
            step="Schritt 2 von 2 · Buchungsdetails"
            title={session.title}
            subtitle={
               <>
                  <Waves className="w-4 h-4 shrink-0" />
                  {new Date(session.startTime).toLocaleString("de-AT", {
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

         <Container className="max-w-4xl mt-8 space-y-6">
            {confirmed ? (
               <BookingConfirmation
                  message="Du hast dir Plätze in dieser Session gesichert."
                  rows={[
                     {
                        label: "Datum",
                        value: new Date(session.startTime).toLocaleDateString(
                           "de-AT",
                           { day: "2-digit", month: "long", year: "numeric" },
                        ),
                     },
                     {
                        label: "Uhrzeit",
                        value: `${new Date(session.startTime).toLocaleTimeString("de-AT", { hour: "2-digit", minute: "2-digit" })} – ${new Date(session.endTime).toLocaleTimeString("de-AT", { hour: "2-digit", minute: "2-digit" })}`,
                     },
                     { label: "Art", value: "Gemeinsame Session" },
                     { label: "Tickets", value: `${pool.ticketCount}` },
                     {
                        label: "Kontakt",
                        value: `${contactName} / ${contactPhone}`,
                     },
                  ]}
               />
            ) : !isBookable ? (
               <Card className="p-5">
                  <p className="text-sm text-muted-foreground">
                     Dieser Slot ist online nicht mehr buchbar.
                  </p>
               </Card>
            ) : !user ? (
               <AuthRequiredCard message="Du brauchst ein Konto, um diesen Slot zu reservieren." />
            ) : (
               <BookingPricePreview
                  kind="shared"
                  equipment={{
                     pool,
                     ownBoardCount,
                     setTicketType,
                     adjustBoard,
                     adjustOwnBoard,
                     adjustWetsuit,
                  }}
                  description={session.description}
                  submitting={submitting}
                  submitLabel="Buchung bestätigen"
                  error={error}
                  onSubmit={handleSubmit}
                  onCouponApplied={(coupon, amounts) => {
                     setAppliedCoupon(coupon);
                     setCouponAmounts(amounts);
                  }}
               />
            )}
         </Container>
      </main>
   );
}
