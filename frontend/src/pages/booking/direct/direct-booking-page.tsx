import { useState } from "react";
import { useParams } from "react-router-dom";
import { Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../authentication/auth-context";
import { priceOrderApi } from "./price-order-api";
import { Card, Container } from "../../../components/ui";
import { AuthRequiredCard } from "../booking-details/auth-required-card";
import { BookingConfirmation } from "../booking-details/booking-confirmation";
import { CheckoutHero } from "../booking-details/checkout-hero";
import { DescriptionBlock } from "../description-block";
import { useContactInfo } from "../use-contact-info";
import { usePriceLookup } from "./use-price-lookup";
import { PriceLoadGuard } from "./price-load-guard";

const INPUT_CLASSES =
   "w-full rounded-xl border border-border px-4 py-3 text-sm text-foreground bg-white focus:outline-none focus:border-primary transition-colors";
const LABEL_CLASSES =
   "font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

export default function DirectBookingPage() {
   const { t } = useTranslation();
   const { priceId } = useParams<{ priceId: string }>();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { price, loading, loadError } = usePriceLookup(
      priceId,
      t("booking.direct.loadErrorTicket"),
   );

   const [quantity, setQuantity] = useState(1);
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
            quantity,
         });
         setConfirmed(true);
      } catch (err) {
         setError(
            err instanceof Error ? err.message : t("booking.detailsPage.bookingFailed"),
         );
      } finally {
         setSubmitting(false);
      }
   }

   return (
      <PriceLoadGuard loading={loading} price={price} loadError={loadError}>
         {(price) => (
            <main className="min-h-screen pt-16 pb-16 bg-background">
               <CheckoutHero
                  step={t("booking.detailsPage.step")}
                  title={price.name}
                  subtitle={
                     <>
                        <Ticket className="w-4 h-4 shrink-0" />{" "}
                        {t("booking.direct.directBooking")} · {price.priceAdult}
                     </>
                  }
               />

               <Container className="max-w-2xl mt-8 space-y-6">
                  {confirmed ? (
                     <BookingConfirmation
                        message={t("booking.direct.confirmedMessage", {
                           name: price.name,
                        })}
                        rows={[
                           { label: t("booking.direct.ticket"), value: price.name },
                           { label: t("booking.direct.quantity"), value: `${quantity}` },
                           {
                              label: t("booking.direct.priceAdult"),
                              value: price.priceAdult,
                           },
                           {
                              label: t("booking.detailsPage.contact"),
                              value: `${contactName} / ${contactPhone}`,
                           },
                        ]}
                     />
                  ) : !user ? (
                     <AuthRequiredCard message={t("booking.direct.authRequiredTicket")} />
                  ) : (
                     <Card className="p-6 sm:p-8 space-y-6">
                        <div>
                           <DescriptionBlock description={price.description} />
                           <div className="flex items-baseline gap-4 mt-4">
                              <div>
                                 <span className="text-xs text-muted-foreground uppercase tracking-wide block">
                                    {t("booking.direct.children")}
                                 </span>
                                 <span className="font-display text-xl font-black text-foreground">
                                    {price.priceChild}
                                 </span>
                              </div>
                              <div>
                                 <span className="text-xs text-muted-foreground uppercase tracking-wide block">
                                    {t("booking.direct.adults")}
                                 </span>
                                 <span className="font-display text-xl font-black text-foreground">
                                    {price.priceAdult}
                                 </span>
                              </div>
                           </div>
                        </div>

                        <form
                           onSubmit={(e) => handleSubmit(e, price.id)}
                           className="space-y-4"
                        >
                           <div>
                              <label className={LABEL_CLASSES}>
                                 {t("booking.direct.quantity")}
                              </label>
                              <input
                                 type="number"
                                 min={1}
                                 value={quantity}
                                 onChange={(e) =>
                                    setQuantity(Math.max(1, Number(e.target.value)))
                                 }
                                 required
                                 className={INPUT_CLASSES}
                              />
                           </div>

                           {error && (
                              <p className="text-sm text-red-600 font-semibold">
                                 {error}
                              </p>
                           )}

                           <button
                              type="submit"
                              disabled={submitting}
                              className="w-full bg-accent hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl text-sm transition-colors disabled:opacity-60"
                           >
                              {submitting
                                 ? t("booking.priceBreakdown.submitting")
                                 : t("booking.detailsPage.confirmBooking")}
                           </button>
                        </form>
                     </Card>
                  )}
               </Container>
            </main>
         )}
      </PriceLoadGuard>
   );
}
