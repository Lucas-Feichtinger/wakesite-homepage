import { useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { bookingSessionApi } from "../booking-api";
import type { HourAvailability } from "../booking-dto";
import { pricesApi } from "../../homepage/prices/prices-api";
import type { PriceResponse } from "../../homepage/prices/prices-dto";
import { useAuth } from "../../authentication/auth-context";
import { Container } from "../../../components/ui";
import { AuthRequiredCard } from "../booking-details/auth-required-card";
import { BookingConfirmation } from "../booking-details/booking-confirmation";
import { BookingPricePreview } from "../booking-details/booking-price-preview";
import type { LiftPref } from "../booking-details/booking-price-preview";
import { CheckoutHero } from "../booking-details/checkout-hero";
import { TicketCountStepper } from "../booking-details/ticket-count-stepper";
import { useContactInfo } from "../use-contact-info";
import { buildTicketRequests, useEquipmentPool } from "../use-equipment-pool";
import { RentalTimePicker } from "./rental-time-picker";
import type { AppliedCoupon } from "../booking-details/coupon-code-field";
import { useAddonPrices } from "../booking-details/use-addon-prices";
import { parseEuroAmount, formatEuroAmount } from "../../../utils/currency";

const LIFT_CAPACITY = 6;

type RentalSelection = {
   date: string;
};

function toLocalDateTime(isoDate: string, hour: number) {
   const pad = (n: number) => String(n).padStart(2, "0");
   return `${isoDate}T${pad(hour)}:00:00`;
}

export default function LiftRentalDetailsPage() {
   const { t, i18n } = useTranslation();
   const dateLocale = i18n.language.startsWith("de") ? "de-AT" : "en-US";
   const location = useLocation();
   const { user } = useAuth();
   const { contactName, contactPhone } = useContactInfo();
   const selection = location.state as RentalSelection | null;
   const date = selection?.date;

   const [availability, setAvailability] = useState<HourAvailability[]>([]);
   const [loadingAvailability, setLoadingAvailability] = useState(true);
   const [startHour, setStartHour] = useState<number | null>(null);
   const [duration, setDuration] = useState(1);

   const [rentalPrice, setRentalPrice] = useState<PriceResponse | null>(null);

   const [liftPreference, setLiftPreference] = useState<LiftPref>("regular");
   const {
      pool,
      ownBoardCount,
      adultCount,
      setTicketCount,
      adjustChildCount,
      adjustBoard,
      adjustOwnBoard,
      adjustWetsuit,
   } = useEquipmentPool(LIFT_CAPACITY);
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState("");
   const [confirmed, setConfirmed] = useState(false);
   const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
      null,
   );
   const [couponAmounts, setCouponAmounts] = useState({
      ticketAmount: 0,
      orderTotal: 0,
   });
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

   useEffect(() => {
      let active = true;

      pricesApi
         .get()
         .then((items) => {
            if (!active) return;
            setRentalPrice(
               items.find((p) => p.bookingType === "RENTAL") ?? null,
            );
         })
         .catch(() => {
            /* description is a nice-to-have, fail silently */
         });

      return () => {
         active = false;
      };
   }, []);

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
      if (!date) return;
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
            ticketAmount: appliedCoupon
               ? couponAmounts.ticketAmount
               : undefined,
            orderTotal: appliedCoupon ? couponAmounts.orderTotal : undefined,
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

   if (!date) {
      return <Navigate to="/booking-calendar?mode=rental" replace />;
   }

   const dateLabel = new Date(`${date}T00:00:00`).toLocaleDateString(dateLocale, {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
   });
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
      <main className="min-h-screen pt-16 pb-16 bg-background">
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
            actions={
               user && !confirmed ? (
                  <TicketCountStepper
                     count={pool.ticketCount}
                     max={LIFT_CAPACITY}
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
               <AuthRequiredCard message={t("booking.liftRental.authRequiredMessage")} />
            ) : (
               <>
                  <RentalTimePicker
                     loading={loadingAvailability}
                     availability={availability}
                     startHour={startHour}
                     duration={duration}
                     maxDuration={maxDurationFromStart}
                     timeLabel={timeLabel}
                     onSelectHour={handleSelectHour}
                     onDurationChange={setDuration}
                  />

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
                     description={rentalPrice?.description}
                     pricing={{ rows: pricingRows, total: pricingTotal }}
                     submitting={submitting}
                     submitLabel={t("booking.liftRental.confirmRental")}
                     error={error}
                     onSubmit={handleSubmit}
                     onCouponApplied={(coupon, amounts) => {
                        setAppliedCoupon(coupon);
                        setCouponAmounts(amounts);
                     }}
                  />
               </>
            )}
         </Container>
      </main>
   );
}
