import { useState } from "react";
import { useParams } from "react-router-dom";
import { Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../authentication/auth-context";
import { priceOrderApi } from "./price-order-api";
import { Container } from "../../../components/ui";
import { AuthRequiredCard } from "../components/auth-required-card";
import { BookingConfirmation } from "../components/booking-confirmation";
import { BookingPricePreview } from "../components/booking-price-preview";
import { CheckoutHero } from "../components/checkout-hero";
import type { LiftPref } from "../booking-details/booking-shared";
import { parseEuroAmount } from "../../../utils/currency";
import { buildAdultChildPricingRows } from "../booking-details/adult-child-pricing";
import { useContactInfo } from "../use-contact-info";
import { buildTicketRequests, useEquipmentPool } from "../use-equipment-pool";
import { usePriceLookup } from "./use-price-lookup";
import { PriceLoadGuard } from "./components/price-load-guard";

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
      adjustCoaching,
      adjustFoil,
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
            const { rows, total } = buildAdultChildPricingRows(
               adultPrice,
               childPrice,
               adultCount,
               childCount,
               t,
            );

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
                              maxTicketCount: MAX_TICKETS,
                              setTicketCount,
                              adjustChildCount,
                              adjustBoard,
                              adjustOwnBoard,
                              adjustWetsuit,
                              adjustCoaching,
                              adjustFoil,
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
