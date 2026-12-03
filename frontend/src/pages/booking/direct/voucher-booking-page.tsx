import { ArrowLeft, Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../authentication/auth-context";
import { priceOrderApi } from "./price-order-api";
import type { TicketType } from "./price-order-dto";
import { Card, Container } from "../../../components/ui";
import { AuthRequiredCard } from "../components/auth-required-card";
import { BookingConfirmation } from "../components/booking-confirmation";
import { BookingPricePreview } from "../components/booking-price-preview";
import { CheckoutHero } from "../components/checkout-hero";
import { SectionTitle } from "../components/section-title";
import { parseEuroAmount, formatEuroAmount } from "../../../utils/currency";
import { useContactInfo } from "../use-contact-info";
import { usePriceCatalog } from "../use-price-catalog";
import { CouponValuePicker } from "./components/coupon-value-picker";
import { GiftRecipientForm } from "./components/gift-recipient-form";
import { VipTicketTypePicker } from "./components/vip-ticket-type-picker";
import { VipUpsellBanner } from "./components/vip-upsell-banner";
import { BookingDisclaimers } from "./components/booking-disclaimers";

export default function VoucherBookingPage() {
   const { t } = useTranslation();
   const [searchParams] = useSearchParams();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const { prices, loading, error: catalogError } = usePriceCatalog();
   const voucherPrice = prices.find((p) => p.code === "GIFT_VOUCHER") ?? null;
   const vipPrice = prices.find((p) => p.code === "VIP_TICKET") ?? null;
   const loadError = catalogError ?? t("booking.direct.loadErrorVoucher");

   const [mode, setMode] = useState<"voucher" | "vip">(
      searchParams.get("ticket") === "vip" ? "vip" : "voucher",
   );

   const [couponValue, setCouponValue] = useState<number>(20);

   const [buyForSomeoneElse, setBuyForSomeoneElse] = useState(false);
   const [recipientFirstName, setRecipientFirstName] = useState("");
   const [recipientLastName, setRecipientLastName] = useState("");
   const [recipientEmail, setRecipientEmail] = useState("");
   const [giftMessage, setGiftMessage] = useState("");
   const [ticketType, setTicketType] = useState<TicketType>("ADULT");

   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState("");
   const [confirmed, setConfirmed] = useState(false);
   const [couponCodes, setCouponCodes] = useState<string[]>([]);

   async function handleVoucherSubmit(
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
            recipientFirstName: buyForSomeoneElse
               ? recipientFirstName
               : undefined,
            recipientLastName: buyForSomeoneElse
               ? recipientLastName
               : undefined,
            recipientEmail: buyForSomeoneElse ? recipientEmail : undefined,
            giftMessage: buyForSomeoneElse ? giftMessage : undefined,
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

   async function handleVipSubmit(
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
            ticketType,
            recipientFirstName: buyForSomeoneElse
               ? recipientFirstName
               : undefined,
            recipientLastName: buyForSomeoneElse
               ? recipientLastName
               : undefined,
            recipientEmail: buyForSomeoneElse ? recipientEmail : undefined,
            giftMessage: buyForSomeoneElse ? giftMessage : undefined,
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

   if (loading) {
      return (
         <div className="min-h-screen pt-32 flex justify-center bg-background">
            <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
         </div>
      );
   }

   if (!voucherPrice) {
      return (
         <div className="min-h-screen pt-32 pb-16 bg-background">
            <Container className="max-w-2xl">
               <p className="text-center text-destructive text-sm">{loadError}</p>
            </Container>
         </div>
      );
   }

   const isVip = mode === "vip" && !!vipPrice;

   const showCheckout = user && !confirmed;
   const containerMaxWidth = showCheckout ? "max-w-6xl" : "max-w-2xl";

   const vipPriceAmount =
      isVip && vipPrice
         ? ticketType === "CHILD"
            ? parseEuroAmount(vipPrice.priceChild)
            : parseEuroAmount(vipPrice.priceAdult)
         : 0;
   const vipTicketTypeLabel =
      ticketType === "CHILD"
         ? t("booking.ticketGearCard.child")
         : t("booking.ticketGearCard.adult");

   const recipientRows = buyForSomeoneElse
      ? [
           {
              label: t("booking.direct.recipient"),
              value: `${recipientFirstName} ${recipientLastName}`,
           },
        ]
      : [];

   return (
      <div
         className={`min-h-screen bg-background ${showCheckout ? "pb-28 lg:pb-16" : "pb-12"}`}
      >
         <CheckoutHero
            step={t("booking.detailsPage.step")}
            title={voucherPrice.name}
            subtitle={
               <>
                  <Ticket className="w-4 h-4 shrink-0" />{" "}
                  {t("booking.direct.directBooking")}
               </>
            }
         />

         <Container className={`${containerMaxWidth} mt-6 space-y-4`}>
            {confirmed && isVip && vipPrice ? (
               <BookingConfirmation
                  message={t("booking.direct.confirmedMessage", {
                     name: vipPrice.name,
                  })}
                  rows={[
                     {
                        label: t("booking.direct.ticket"),
                        value: vipPrice.name,
                     },
                     {
                        label: t("booking.direct.ticketType"),
                        value: vipTicketTypeLabel,
                     },
                     ...recipientRows,
                     ...(couponCodes.length > 0
                        ? [
                             {
                                label: t("booking.direct.discountCodes"),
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
            ) : confirmed ? (
               <BookingConfirmation
                  message={t("booking.direct.confirmedMessage", {
                     name: voucherPrice.name,
                  })}
                  rows={[
                     {
                        label: t("booking.direct.voucher"),
                        value: formatEuroAmount(couponValue),
                     },
                     ...recipientRows,
                     ...(couponCodes.length > 0
                        ? [
                             {
                                label: t("booking.direct.voucherCode"),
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
                  message={t(
                     isVip
                        ? "booking.direct.authRequiredTicket"
                        : "booking.direct.authRequiredVoucher",
                  )}
               />
            ) : (
               <>
                  <BookingPricePreview
                     mainContent={
                        <>
                           {!isVip && vipPrice && (
                              <VipUpsellBanner
                                 onSelect={() => setMode("vip")}
                              />
                           )}
                           <Card className="p-5 sm:p-6">
                              {isVip && vipPrice ? (
                                 <div className="flex items-center justify-between mb-4">
                                    <SectionTitle>
                                       {t("booking.direct.ticket")}
                                    </SectionTitle>
                                    <button
                                       type="button"
                                       onClick={() => setMode("voucher")}
                                       className="flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 rounded-full px-3 py-1.5 transition-colors"
                                    >
                                       <ArrowLeft className="w-3.5 h-3.5" />
                                       {t("booking.direct.backToVoucher")}
                                    </button>
                                 </div>
                              ) : (
                                 <SectionTitle>
                                    {t("booking.direct.voucher")}
                                 </SectionTitle>
                              )}
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                                 <div className="space-y-4">
                                    {isVip && vipPrice ? (
                                       <VipTicketTypePicker
                                          ticketType={ticketType}
                                          onTicketTypeChange={setTicketType}
                                          priceAdult={vipPrice.priceAdult}
                                          priceChild={vipPrice.priceChild}
                                       />
                                    ) : (
                                       <CouponValuePicker
                                          value={couponValue}
                                          onChange={setCouponValue}
                                       />
                                    )}
                                    <GiftRecipientForm
                                       enabled={buyForSomeoneElse}
                                       onToggle={() =>
                                          setBuyForSomeoneElse(
                                             !buyForSomeoneElse,
                                          )
                                       }
                                       firstName={recipientFirstName}
                                       onFirstNameChange={
                                          setRecipientFirstName
                                       }
                                       lastName={recipientLastName}
                                       onLastNameChange={setRecipientLastName}
                                       email={recipientEmail}
                                       onEmailChange={setRecipientEmail}
                                       message={giftMessage}
                                       onMessageChange={setGiftMessage}
                                    />
                                 </div>
                                 <BookingDisclaimers
                                    title={t("booking.direct.disclaimersTitle")}
                                    items={
                                       t(
                                          isVip
                                             ? "booking.direct.vipDisclaimers"
                                             : "booking.direct.voucherDisclaimers",
                                          { returnObjects: true },
                                       ) as string[]
                                    }
                                 />
                              </div>
                           </Card>
                        </>
                     }
                     pricing={
                        isVip
                           ? {
                                rows: [
                                   {
                                      label: vipTicketTypeLabel,
                                      value: formatEuroAmount(vipPriceAmount),
                                   },
                                ],
                                total: vipPriceAmount,
                             }
                           : {
                                rows: [
                                   {
                                      label: t("booking.direct.voucher"),
                                      value: formatEuroAmount(couponValue),
                                   },
                                ],
                                total: couponValue,
                             }
                     }
                     submitting={submitting}
                     submitLabel={t("booking.detailsPage.confirmBooking")}
                     error={error}
                     onSubmit={(e) =>
                        isVip && vipPrice
                           ? handleVipSubmit(e, vipPrice.id)
                           : handleVoucherSubmit(e, voucherPrice.id)
                     }
                  />
               </>
            )}
         </Container>
      </div>
   );
}
