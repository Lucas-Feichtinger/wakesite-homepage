import { useState } from "react";
import { useParams } from "react-router-dom";
import { Ticket } from "lucide-react";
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
   const { priceId } = useParams<{ priceId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { price, loading, loadError } = usePriceLookup(
      priceId,
      "Ticket konnte nicht geladen werden.",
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
         setError(err instanceof Error ? err.message : "Buchung fehlgeschlagen.");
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

            return (
               <main className="min-h-screen pt-16 pb-16 bg-background">
                  <CheckoutHero
                     step="Schritt 2 von 2 · Buchungsdetails"
                     title={price.name}
                     subtitle={
                        <>
                           <Ticket className="w-4 h-4 shrink-0" /> Direktbuchung ·{" "}
                           {price.priceAdult}
                        </>
                     }
                  />

                  <Container className="max-w-4xl mt-8 space-y-6">
                     {confirmed ? (
                        <BookingConfirmation
                           message={`Deine Buchung für „${price.name}“ ist eingegangen. Wir melden uns bei Bedarf telefonisch.`}
                           rows={[
                              { label: "Ticket", value: price.name },
                              {
                                 label: "Ticket-Typ",
                                 value: ticketType === "CHILD" ? "Kind" : "Erwachsener",
                              },
                              { label: "Menge", value: `${quantity}` },
                              ...(buyForSomeoneElse
                                 ? [
                                      {
                                         label: "Empfänger",
                                         value: `${recipientFirstName} ${recipientLastName}`,
                                      },
                                   ]
                                 : []),
                              ...(couponCodes.length > 0
                                 ? [
                                      {
                                         label: "Rabattcode(s)",
                                         value: couponCodes.join(", "),
                                      },
                                   ]
                                 : []),
                              {
                                 label: "Kontakt",
                                 value: `${contactName} / ${contactPhone}`,
                              },
                           ]}
                        />
                     ) : !user ? (
                        <AuthRequiredCard message="Du brauchst ein Konto, um dieses Ticket zu buchen. Deine Auswahl bleibt erhalten." />
                     ) : (
                        <>
                           <Card className="p-6 sm:p-8">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                 <DescriptionBlock description={price.description} />

                                 <div className="space-y-5">
                                    <VipGiftRecipient
                                       enabled={buyForSomeoneElse}
                                       onToggle={() =>
                                          setBuyForSomeoneElse(!buyForSomeoneElse)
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
                              kind="shared"
                              directPricing={{
                                 rows: [
                                    {
                                       label: `${ticketType === "CHILD" ? "Kind" : "Erwachsener"} × ${quantity}`,
                                       value: formatEuroAmount(total),
                                    },
                                 ],
                                 total,
                              }}
                              submitting={submitting}
                              submitLabel="Buchung bestätigen"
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
