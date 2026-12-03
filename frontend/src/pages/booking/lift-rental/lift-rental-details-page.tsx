import { useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { bookingSessionApi } from "../booking-api";
import type { HourAvailability } from "../booking-dto";
import { usePriceCatalog } from "../use-price-catalog";
import { useAuth } from "../../authentication/auth-context";
import { Card, Container } from "../../../components/ui";
import { AuthRequiredCard } from "../components/auth-required-card";
import { BookingConfirmation } from "../components/booking-confirmation";
import { BookingPricePreview } from "../components/booking-price-preview";
import type { LiftPref } from "../components/booking-price-preview";
import { CheckoutHero } from "../components/checkout-hero";
import { useContactInfo } from "../use-contact-info";
import { buildTicketRequests, useEquipmentPool } from "../use-equipment-pool";
import { RentalTimePicker } from "./components/rental-time-picker";
import type { AppliedCoupon } from "../components/coupon-code-field";
import { useAddonPrices } from "../booking-details/use-addon-prices";
import { parseEuroAmount, formatEuroAmount } from "../../../utils/currency";
import { dateLocale as getDateLocale } from "../../../utils/util-functions";

const MAX_RENTAL_TICKETS = 6;

type RentalSelection = {
   date: string;
};

function toLocalDateTime(isoDate: string, hour: number) {
   const pad = (n: number) => String(n).padStart(2, "0");
   return `${isoDate}T${pad(hour)}:00:00`;
}

export default function LiftRentalDetailsPage() {
   const { t, i18n } = useTranslation();
   const dateLocale = getDateLocale(i18n.language);
   const location = useLocation();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const selection = location.state as RentalSelection | null;
   const date = selection?.date;

   const [availability, setAvailability] = useState<HourAvailability[]>([]);
   const [loadingAvailability, setLoadingAvailability] = useState(true);
   const [startHour, setStartHour] = useState<number | null>(null);
   const [duration, setDuration] = useState(1);

   const { prices, loading: loadingPrices, error: priceError } =
      usePriceCatalog();
   const rentalPrice = prices.find((p) => p.code === "RENTAL") ?? null;
   const priceLoadFailed =
      !loadingPrices && (priceError !== null || rentalPrice === null);

   const [liftPreference, setLiftPreference] = useState<LiftPref>("regular");
   const equipment = useEquipmentPool(MAX_RENTAL_TICKETS);
   const { pool, ownBoardCount } = equipment;
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState("");
   const [confirmed, setConfirmed] = useState(false);
   const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
      null,
   );
   const addonPrices = useAddonPrices();

   useEffect(() => {
      if (!date) return;
      let active = true;

      async function load() {
         setLoadingAvailability(true);
         setStartHour(null);
         setDuration(1);
         try {
            const data = await bookingSessionApi.getRentalAvailability(date!);
            if (active) setAvailability(data);
         } finally {
            if (active) setLoadingAvailability(false);
         }
      }

      load();

      return () => {
         active = false;
      };
   }, [date]);

   const maxDurationFromStart = useMemo(() => {
      if (startHour === null) return 0;

      let run = 0;
      for (const entry of availability) {
         const hour = Number(entry.hour.slice(0, 2));
         if (hour < startHour) continue;
         if (!entry.bookable) break;
         run += 1;
      }
      return run;
   }, [availability, startHour]);

   function handleSelectHour(hour: number, bookable: boolean) {
      if (!bookable) return;
      setStartHour(hour);
      setDuration(1);
   }

   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      if (!date || priceLoadFailed) return;
      if (startHour === null) {
         setError(t("booking.liftRental.startTimeRequired"));
         return;
      }

      setSubmitting(true);
      setError("");

      try {
         await bookingSessionApi.bookLiftRental({
            startTime: toLocalDateTime(date, startHour),
            endTime: toLocalDateTime(date, startHour + duration),
            contactName,
            contactPhone,
            liftPreference,
            tickets: buildTicketRequests(pool, ownBoardCount),
            couponCode: appliedCoupon?.code,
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

   if (!date) {
      return <Navigate to="/booking-calendar?mode=rental" replace />;
   }

   const dateLabel = new Date(`${date}T00:00:00`).toLocaleDateString(
      dateLocale,
      {
         weekday: "long",
         day: "2-digit",
         month: "long",
         year: "numeric",
      },
   );
   const endHour = startHour !== null ? startHour + duration : null;
   const timeLabel =
      startHour !== null
         ? t("booking.liftRental.timeRange", {
              start: `${String(startHour).padStart(2, "0")}:00`,
              end: `${String(endHour).padStart(2, "0")}:00`,
           })
         : t("booking.liftRental.timeOpen");
   const showCheckout = Boolean(user) && !confirmed;
   const basePrice = rentalPrice ? parseEuroAmount(rentalPrice.priceAdult) : 0;
   const extraHours = Math.max(0, duration - 1);
   const extraHourCost = extraHours * addonPrices.rentalExtraHour;
   const pricingRows = [
      {
         label: t("booking.pricing.exclusiveLiftRental"),
         value: formatEuroAmount(basePrice),
      },
      ...(extraHours > 0
         ? [
              {
                 label: t("booking.pricing.extraHour", { count: extraHours }),
                 value: `+${formatEuroAmount(extraHourCost)}`,
              },
           ]
         : []),
   ];
   const pricingTotal = basePrice + extraHourCost;
   const liftName = t(
      liftPreference === "pro"
         ? "booking.liftPreference.pro.name"
         : "booking.liftPreference.regular.name",
   );

   return (
      <div
         className={`min-h-screen bg-background ${showCheckout ? "pb-28 lg:pb-16" : "pb-16"}`}
      >
         <CheckoutHero
            step={t("booking.detailsPage.step")}
            title={
               <>
                  {t("booking.liftRental.title")}{" "}
                  <span className="logo-heading font-black tracking-tight text-accent">
                     {t("booking.liftRental.titleHighlight")}
                  </span>
               </>
            }
            subtitle={
               <>
                  <Zap className="w-4 h-4 shrink-0" /> {dateLabel} · {timeLabel}
               </>
            }
         />

         <Container
            className={`${showCheckout ? "max-w-6xl" : "max-w-2xl"} mt-8 space-y-6`}
         >
            {confirmed ? (
               <BookingConfirmation
                  message={t("booking.liftRental.confirmedMessage", {
                     count: pool.ticketCount,
                  })}
                  rows={[
                     { label: t("booking.detailsPage.date"), value: dateLabel },
                     { label: t("booking.detailsPage.time"), value: timeLabel },
                     {
                        label: t("booking.detailsPage.type"),
                        value: t("booking.pricing.exclusiveLiftRental"),
                     },
                     {
                        label: t("booking.priceBreakdown.groupSize"),
                        value: t("booking.liftRental.groupSizeValue", {
                           count: pool.ticketCount,
                        }),
                     },
                     {
                        label: t("booking.liftRental.lift"),
                        value: liftName,
                     },
                     {
                        label: t("booking.detailsPage.contact"),
                        value: `${contactName} / ${contactPhone}`,
                     },
                  ]}
               />
            ) : !user ? (
               <AuthRequiredCard
                  message={t("booking.liftRental.authRequiredMessage")}
               />
            ) : priceLoadFailed ? (
               <Card className="p-5">
                  <p role="alert" className="text-sm text-destructive">
                     {t("booking.liftRental.priceLoadError")}
                  </p>
               </Card>
            ) : (
               <>
                  <BookingPricePreview
                     beforeTickets={
                        <RentalTimePicker
                           loading={loadingAvailability}
                           availability={availability}
                           startHour={startHour}
                           duration={duration}
                           maxDuration={maxDurationFromStart}
                           onSelectHour={handleSelectHour}
                           onDurationChange={setDuration}
                        />
                     }
                     equipment={equipment}
                     liftPreference={liftPreference}
                     onLiftPreferenceChange={setLiftPreference}
                     description={rentalPrice?.description}
                     pricing={{ rows: pricingRows, total: pricingTotal }}
                     submitting={submitting}
                     submitLabel={t("booking.liftRental.confirmRental")}
                     error={error}
                     onSubmit={handleSubmit}
                     onCouponApplied={setAppliedCoupon}
                  />
               </>
            )}
         </Container>
      </div>
   );
}
