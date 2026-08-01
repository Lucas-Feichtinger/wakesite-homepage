import { useState } from "react";
import { useParams } from "react-router-dom";
import { Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../authentication/auth-context";
import { priceOrderApi } from "./price-order-api";
import type { TicketType } from "./price-order-dto";
import { Card, Container } from "../../../components/ui";
import { AuthRequiredCard } from "../booking-details/auth-required-card";
import { BookingConfirmation } from "../booking-details/booking-confirmation";
import { BookingPricePreview } from "../booking-details/booking-price-preview";
import { CheckoutHero } from "../booking-details/checkout-hero";
import { parseEuroAmount, formatEuroAmount } from "../../../utils/currency";
import { DescriptionBlock } from "../description-block";
import { useContactInfo } from "../use-contact-info";
import { usePriceLookup } from "./use-price-lookup";
import { PriceLoadGuard } from "./price-load-guard";
import { VipGiftRecipient } from "./vip-gift-recipient";
import { VipTicketQuantityPicker } from "./vip-ticket-quantity-picker";

const MAX_QUANTITY = 6;

export default function VipTicketBookingPage() {
   const { t } = useTranslation();
   const { priceId } = useParams<{ priceId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { price, loading, loadError } = usePriceLookup(
      priceId,
      t("booking.direct.loadErrorTicket"),
   );

   const [buyForSomeoneElse, setBuyForSomeoneElse] = useState(false);
   const [recipientFirstName, setRecipientFirstName] = useState("");
   const [recipientLastName, setRecipientLastName] = useState("");
   const [ticketType, setTicketType] = useState<TicketType>("ADULT");
   const [quantity, setQuantity] = useState(1);
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState("");
   const [confirmed, setConfirmed] = useState(false);
   const [couponCodes, setCouponCodes] = useState<string[]>([]);

   async function handleSubmit(
      event: React.FormEvent<HTMLFormElement>,
      priceId: string,
   ) {
      event.preventDefault();

      setSubmitting(true);
      setError("");

      try {
         const response = await priceOrderApi.create({
            priceId,
            contactName,
            contactPhone,
            quantity,
            ticketType,
            recipientFirstName: buyForSomeoneElse
               ? recipientFirstName
               : undefined,
            recipientLastName: buyForSomeoneElse
               ? recipientLastName
               : undefined,
         });
         setCouponCodes(response.couponCodes ?? []);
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
            const unitPrice =
               ticketType === "CHILD"
                  ? parseEuroAmount(price.priceChild)
                  : parseEuroAmount(price.priceAdult);
            const total = unitPrice * quantity;
            const ticketTypeLabel =
               ticketType === "CHILD"
                  ? t("booking.ticketGearCard.child")
                  : t("booking.ticketGearCard.adult");

            return (
               <main className="min-h-screen pb-16 bg-background">
                  <CheckoutHero
                     step={t("booking.detailsPage.step")}
                     title={price.name}
                     subtitle={
                        <>
                           <Ticket className="w-4 h-4 shrink-0" />{" "}
                           {t("booking.direct.directBooking")} ·{" "}
                           {price.priceAdult}
                        </>
                     }
                  />

                  <Container className="max-w-4xl mt-8 space-y-6">
                     {confirmed ? (
                        <BookingConfirmation
                           message={t("booking.direct.confirmedMessage", {
                              name: price.name,
                           })}
                           rows={[
                              {
                                 label: t("booking.direct.ticket"),
                                 value: price.name,
                              },
                              {
                                 label: t("booking.direct.ticketType"),
                                 value: ticketTypeLabel,
                              },
                              {
                                 label: t("booking.direct.quantity"),
                                 value: `${quantity}`,
                              },
                              ...(buyForSomeoneElse
                                 ? [
                                      {
                                         label: t("booking.direct.recipient"),
                                         value: `${recipientFirstName} ${recipientLastName}`,
                                      },
                                   ]
                                 : []),
                              ...(couponCodes.length > 0
                                 ? [
                                      {
                                         label: t(
                                            "booking.direct.discountCodes",
                                         ),
                                         value: couponCodes.join(", "),
                                      },
                                   ]
                                 : []),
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
                        <>
                           <Card className="p-6 sm:p-8">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                 <DescriptionBlock
                                    description={price.description}
                                 />

                                 <div className="space-y-5">
                                    <VipGiftRecipient
                                       enabled={buyForSomeoneElse}
                                       onToggle={() =>
                                          setBuyForSomeoneElse(
                                             !buyForSomeoneElse,
                                          )
                                       }
                                       firstName={recipientFirstName}
                                       onFirstNameChange={setRecipientFirstName}
                                       lastName={recipientLastName}
                                       onLastNameChange={setRecipientLastName}
                                    />

                                    <VipTicketQuantityPicker
                                       ticketType={ticketType}
                                       onTicketTypeChange={setTicketType}
                                       priceAdult={price.priceAdult}
                                       priceChild={price.priceChild}
                                       quantity={quantity}
                                       onQuantityChange={setQuantity}
                                       maxQuantity={MAX_QUANTITY}
                                    />
                                 </div>
                              </div>
                           </Card>

                           <BookingPricePreview
                              pricing={{
                                 rows: [
                                    {
                                       label: `${ticketTypeLabel} × ${quantity}`,
                                       value: formatEuroAmount(total),
                                    },
                                 ],
                                 total,
                              }}
                              submitting={submitting}
                              submitLabel={t(
                                 "booking.detailsPage.confirmBooking",
                              )}
                              error={error}
                              onSubmit={(e) => handleSubmit(e, price.id)}
                           />
                        </>
                     )}
                  </Container>
               </main>
            );
         }}
      </PriceLoadGuard>
   );
}
