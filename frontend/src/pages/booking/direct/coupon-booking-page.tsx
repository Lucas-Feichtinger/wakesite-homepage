import { useState } from "react";
import { useParams } from "react-router-dom";
import { Ticket } from "lucide-react";
import { useAuth } from "../../authentication/auth-context";
import { priceOrderApi } from "./price-order-api";
import { Card, Container } from "../../../components/ui";
import { AuthRequiredCard } from "../booking-details/auth-required-card";
import { BookingConfirmation } from "../booking-details/booking-confirmation";
import { BookingPricePreview } from "../booking-details/booking-price-preview";
import { CheckoutHero } from "../booking-details/checkout-hero";
import { formatEuroAmount } from "../../../utils/currency";
import { DescriptionBlock } from "../description-block";
import { useContactInfo } from "../use-contact-info";
import { usePriceLookup } from "./use-price-lookup";
import { PriceLoadGuard } from "./price-load-guard";
import { CouponValuePicker } from "./coupon-value-picker";

export default function CouponBookingPage() {
   const { priceId } = useParams<{ priceId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { price, loading, loadError } = usePriceLookup(
      priceId,
      "Gutschein konnte nicht geladen werden.",
   );

   const [couponValue, setCouponValue] = useState<number>(20);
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
            quantity: 1,
            couponValue,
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
         {(price) => (
            <main className="min-h-screen pt-16 pb-16 bg-background">
               <CheckoutHero
                  step="Schritt 2 von 2 · Buchungsdetails"
                  title={price.name}
                  subtitle={
                     <>
                        <Ticket className="w-4 h-4 shrink-0" /> Direktbuchung
                     </>
                  }
               />

               <Container className="max-w-4xl mt-8 space-y-6">
                  {confirmed ? (
                     <BookingConfirmation
                        message={`Deine Buchung für „${price.name}“ ist eingegangen. Wir melden uns bei Bedarf telefonisch.`}
                        rows={[
                           {
                              label: "Gutschein",
                              value: formatEuroAmount(couponValue),
                           },
                           ...(couponCodes.length > 0
                              ? [{ label: "Gutscheincode", value: couponCodes.join(", ") }]
                              : []),
                           {
                              label: "Kontakt",
                              value: `${contactName} / ${contactPhone}`,
                           },
                        ]}
                     />
                  ) : !user ? (
                     <AuthRequiredCard message="Du brauchst ein Konto, um diesen Gutschein zu kaufen. Deine Auswahl bleibt erhalten." />
                  ) : (
                     <>
                        <Card className="p-6 sm:p-8">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                              <DescriptionBlock description={price.description} />
                              <CouponValuePicker
                                 value={couponValue}
                                 onChange={setCouponValue}
                              />
                           </div>
                        </Card>

                        <BookingPricePreview
                           kind="shared"
                           directPricing={{
                              rows: [
                                 {
                                    label: "Gutschein",
                                    value: formatEuroAmount(couponValue),
                                 },
                              ],
                              total: couponValue,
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
         )}
      </PriceLoadGuard>
   );
}
