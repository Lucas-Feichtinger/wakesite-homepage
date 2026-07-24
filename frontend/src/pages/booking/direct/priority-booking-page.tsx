import { useState } from "react";
import { useParams } from "react-router-dom";
import { Zap } from "lucide-react";
import { useAuth } from "../../authentication/auth-context";
import { priceOrderApi } from "./price-order-api";
import { Card, Container } from "../../../components/ui";
import { AuthRequiredCard } from "../booking-details/auth-required-card";
import { BookingConfirmation } from "../booking-details/booking-confirmation";
import { BookingPricePreview } from "../booking-details/booking-price-preview";
import { CheckoutHero } from "../booking-details/checkout-hero";
import { GEAR_PRICES } from "../booking-details/booking-shared";
import { parseEuroAmount, formatEuroAmount } from "../../../utils/currency";
import { DescriptionBlock } from "../description-block";
import { useContactInfo } from "../use-contact-info";
import { useTicketsGear } from "../use-tickets-gear";
import { usePriceLookup } from "./use-price-lookup";
import { PriceLoadGuard } from "./price-load-guard";

const INPUT_CLASSES =
   "w-full rounded-xl border border-border px-4 py-3 text-sm text-foreground bg-white focus:outline-none focus:border-primary transition-colors";
const LABEL_CLASSES =
   "font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

const MAX_TICKETS = 12;

export default function PriorityBookingPage() {
   const { priceId } = useParams<{ priceId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { price, loading, loadError } = usePriceLookup(
      priceId,
      "Ticket konnte nicht geladen werden.",
   );

   const {
      ticketsGear,
      ticketCount,
      handleTicketCountChange,
      handleTicketGearChange,
   } = useTicketsGear(MAX_TICKETS);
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
            tickets: ticketsGear.map((t) => ({
               boardChoice: t.board,
               wetsuit: t.wetsuit,
               ticketType: t.ticketType,
            })),
         });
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
            const adultPrice = parseEuroAmount(price.priceAdult);
            const childPrice = parseEuroAmount(price.priceChild);
            const adultCount = ticketsGear.filter(
               (t) => t.ticketType !== "CHILD",
            ).length;
            const childCount = ticketsGear.filter(
               (t) => t.ticketType === "CHILD",
            ).length;
            const boardBeginnerCount = ticketsGear.filter(
               (t) => t.board === "beginner",
            ).length;
            const boardProCount = ticketsGear.filter(
               (t) => t.board === "pro",
            ).length;
            const wetsuitCount = ticketsGear.filter((t) => t.wetsuit).length;

            const rows = [
               ...(adultCount > 0
                  ? [
                       {
                          label: `Erwachsener${adultCount > 1 ? ` (${adultCount}x)` : ""}`,
                          value: formatEuroAmount(adultPrice * adultCount),
                       },
                    ]
                  : []),
               ...(childCount > 0
                  ? [
                       {
                          label: `Kind${childCount > 1 ? ` (${childCount}x)` : ""}`,
                          value: formatEuroAmount(childPrice * childCount),
                       },
                    ]
                  : []),
               ...(boardProCount > 0
                  ? [
                       {
                          label: `Pro Board${boardProCount > 1 ? ` (${boardProCount}x)` : ""}`,
                          value: `+€${GEAR_PRICES.boardPro * boardProCount}`,
                       },
                    ]
                  : []),
               ...(boardBeginnerCount > 0
                  ? [
                       {
                          label: `Beginner Board${boardBeginnerCount > 1 ? ` (${boardBeginnerCount}x)` : ""}`,
                          value: `+€${GEAR_PRICES.boardBeginner * boardBeginnerCount}`,
                       },
                    ]
                  : []),
               ...(wetsuitCount > 0
                  ? [
                       {
                          label: `Neoprenanzug${wetsuitCount > 1 ? ` (${wetsuitCount}x)` : ""}`,
                          value: `+€${GEAR_PRICES.wetsuit * wetsuitCount}`,
                       },
                    ]
                  : []),
            ];
            const total =
               adultPrice * adultCount +
               childPrice * childCount +
               boardProCount * GEAR_PRICES.boardPro +
               boardBeginnerCount * GEAR_PRICES.boardBeginner +
               wetsuitCount * GEAR_PRICES.wetsuit;

            return (
               <main className="min-h-screen pt-16 pb-16 bg-background">
                  <CheckoutHero
                     step="Schritt 2 von 2 · Buchungsdetails"
                     title={price.name}
                     subtitle={
                        <>
                           <Zap className="w-4 h-4 shrink-0" /> Ohne festen
                           Termin · {price.priceAdult}
                        </>
                     }
                  />

                  <Container className="max-w-4xl mt-8 space-y-6">
                     {confirmed ? (
                        <BookingConfirmation
                           message="Dein Priority-Ticket ist bereit. Komm einfach vorbei, solange der Lift in Betrieb ist, und melde dich am Steg."
                           rows={[
                              { label: "Ticket", value: price.name },
                              { label: "Tickets", value: `${ticketCount}` },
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

                                 <div>
                                    <label className={LABEL_CLASSES}>
                                       Anzahl Tickets (max. {MAX_TICKETS})
                                    </label>
                                    <input
                                       type="number"
                                       min={1}
                                       max={MAX_TICKETS}
                                       value={ticketCount}
                                       onChange={(e) =>
                                          handleTicketCountChange(
                                             Number(e.target.value),
                                          )
                                       }
                                       className={INPUT_CLASSES}
                                    />
                                 </div>
                              </div>
                           </Card>

                           <BookingPricePreview
                              kind="shared"
                              ticketsGear={ticketsGear}
                              onTicketGearChange={handleTicketGearChange}
                              directPricing={{ rows, total }}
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
