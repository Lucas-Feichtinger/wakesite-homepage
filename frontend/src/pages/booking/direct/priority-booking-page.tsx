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
import { usePriceCatalog } from "../use-price-catalog";
import { PriceLoadGuard } from "./components/price-load-guard";

const MAX_TICKETS = 12;

export default function PriorityBookingPage() {
   const { t } = useTranslation();
   const { priceId } = useParams<{ priceId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { prices, loading, error: catalogError } = usePriceCatalog();
   const price = prices.find((item) => item.id === priceId) ?? null;
   const loadError = catalogError ?? t("booking.direct.loadErrorTicket");

   const equipment = useEquipmentPool(MAX_TICKETS);
   const { pool, ownBoardCount, adultCount } = equipment;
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
               <div
                  className={`min-h-screen bg-background ${showCheckout ? "pb-28 lg:pb-16" : "pb-16"}`}
               >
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
                           equipment={equipment}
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
               </div>
            );
         }}
      </PriceLoadGuard>
   );
}
