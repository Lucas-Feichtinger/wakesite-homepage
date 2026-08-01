import { useState } from "react";
import { useParams } from "react-router-dom";
import { Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../authentication/auth-context";
import { priceOrderApi } from "./price-order-api";
import { Container } from "../../../components/ui";
import { AuthRequiredCard } from "../booking-details/auth-required-card";
import { BookingConfirmation } from "../booking-details/booking-confirmation";
import { BookingPricePreview } from "../booking-details/booking-price-preview";
import { CheckoutHero } from "../booking-details/checkout-hero";
import { TicketCountStepper } from "../booking-details/ticket-count-stepper";
import type { LiftPref } from "../booking-details/booking-shared";
import { parseEuroAmount, formatEuroAmount } from "../../../utils/currency";
import { useContactInfo } from "../use-contact-info";
import { buildTicketRequests, useEquipmentPool } from "../use-equipment-pool";
import { usePriceLookup } from "./use-price-lookup";
import { PriceLoadGuard } from "./price-load-guard";

const MAX_TICKETS = 12;

export default function PriorityBookingPage() {
   const { t } = useTranslation();
   const { priceId } = useParams<{ priceId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { price, loading, loadError } = usePriceLookup(
      priceId,
      t("booking.direct.loadErrorTicket"),
   );

   const {
      pool,
      ownBoardCount,
      adultCount,
      setTicketCount,
      adjustChildCount,
      adjustBoard,
      adjustOwnBoard,
      adjustWetsuit,
   } = useEquipmentPool(MAX_TICKETS);
   const [liftPreference, setLiftPreference] = useState<LiftPref>("regular");
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState("");
   const [confirmed, setConfirmed] = useState(false);

   async function handleSubmit(
      event: React.FormEvent<HTMLFormElement>,
      priceId: string,
   ) {
      event.preventDefault();

      setSubmitting(true);
      setError("");

      try {
         await priceOrderApi.create({
            priceId,
            contactName,
            contactPhone,
            tickets: buildTicketRequests(pool, ownBoardCount),
         });
         setConfirmed(true);
      } catch (err) {
         setError(
            err instanceof Error
               ? err.message
               : t("booking.detailsPage.bookingFailed"),
         );
      } finally {
         setSubmitting(false);
      }
   }

   return (
      <PriceLoadGuard loading={loading} price={price} loadError={loadError}>
         {(price) => {
            const adultPrice = parseEuroAmount(price.priceAdult);
            const childPrice = parseEuroAmount(price.priceChild);
            const childCount = pool.childCount;

            const rows = [
               ...(adultCount > 0
                  ? [
                       {
                          label: t("booking.direct.adultCount", {
                             count: adultCount,
                          }),
                          value: formatEuroAmount(adultPrice * adultCount),
                       },
                    ]
                  : []),
               ...(childCount > 0
                  ? [
                       {
                          label: t("booking.direct.childCount", {
                             count: childCount,
                          }),
                          value: formatEuroAmount(childPrice * childCount),
                       },
                    ]
                  : []),
            ];
            const total = adultPrice * adultCount + childPrice * childCount;

            const showCheckout = user && !confirmed;

            return (
               <main className="min-h-screen pb-16 bg-background">
                  <CheckoutHero
                     step={t("booking.detailsPage.step")}
                     title={price.name}
                     subtitle={
                        <>
                           <Zap className="w-4 h-4 shrink-0" />{" "}
                           {t("booking.direct.noFixedDate")} ·{" "}
                           {price.priceAdult}
                        </>
                     }
                     actions={
                        showCheckout ? (
                           <TicketCountStepper
                              count={pool.ticketCount}
                              max={MAX_TICKETS}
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
                           message={t(
                              "booking.direct.priorityConfirmedMessage",
                           )}
                           rows={[
                              {
                                 label: t("booking.direct.ticket"),
                                 value: price.name,
                              },
                              {
                                 label: t("booking.detailsPage.tickets"),
                                 value: `${pool.ticketCount}`,
                              },
                              {
                                 label: t("booking.detailsPage.contact"),
                                 value: `${contactName} / ${contactPhone}`,
                              },
                           ]}
                        />
                     ) : !user ? (
                        <AuthRequiredCard
                           message={t("booking.direct.authRequiredTicket")}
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
                           liftPreference={liftPreference}
                           onLiftPreferenceChange={setLiftPreference}
                           description={price.description}
                           pricing={{ rows, total }}
                           submitting={submitting}
                           submitLabel={t("booking.detailsPage.confirmBooking")}
                           error={error}
                           onSubmit={(e) => handleSubmit(e, price.id)}
                        />
                     )}
                  </Container>
               </main>
            );
         }}
      </PriceLoadGuard>
   );
}
