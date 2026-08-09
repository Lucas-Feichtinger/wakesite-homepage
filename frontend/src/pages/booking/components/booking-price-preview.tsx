import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Tag } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { LiftPref } from "../booking-details/booking-shared";
import { LiftPreferenceCard } from "./lift-preference-card";
import { EquipmentPoolCard } from "./equipment-pool-card";
import { TicketTypeCard } from "./ticket-type-card";
import { TopSummaryCard } from "./top-summary-card";
import { CouponCodeField } from "./coupon-code-field";
import type { AppliedCoupon } from "./coupon-code-field";
import type { PaymentMethod } from "./payment-method-picker";
import { PriceBreakdownCard } from "./price-breakdown-card";
import { StickySubmitBar } from "./sticky-submit-bar";
import { useAddonPrices } from "../booking-details/use-addon-prices";
import type { EquipmentPool } from "../use-equipment-pool";
import type { Employee } from "../models/session-calendar-entry";

const FORM_ID = "checkout-form";

export type { BoardChoice, LiftPref } from "../booking-details/booking-shared";

type EquipmentPoolProps = {
   pool: EquipmentPool;
   ownBoardCount: number;
   adultCount: number;
   maxTicketCount: number;
   setTicketCount: (value: number) => void;
   adjustChildCount: (delta: 1 | -1) => void;
   adjustBoard: (kind: "beginner" | "pro", delta: 1 | -1) => void;
   adjustOwnBoard: (delta: 1 | -1) => void;
   adjustWetsuit: (delta: 1 | -1) => void;
   adjustCoaching: (delta: 1 | -1) => void;
   adjustFoil: (delta: 1 | -1) => void;
};

type SessionInfo = {
   typeLabel?: string;
   durationLabel?: string;
   spotsLeft?: number;
   capacity?: number;
   employees?: Employee[];
};

type Props = {
   partySize?: number;
   onPartySizeChange?: (value: number) => void;
   partySizeMax?: number;
   equipment?: EquipmentPoolProps;
   liftPreference?: LiftPref;
   onLiftPreferenceChange?: (value: LiftPref) => void;
   description?: string;
   sessionInfo?: SessionInfo;
   beforeTickets?: ReactNode;
   pricing: { rows: { label: string; value: string }[]; total: number };
   mainContent?: ReactNode;
   submitting: boolean;
   submitLabel: string;
   error?: string;
   onSubmit: (event: FormEvent<HTMLFormElement>) => void;
   onCouponApplied?: (
      coupon: AppliedCoupon | null,
      amounts: { ticketAmount: number; orderTotal: number },
   ) => void;
};

/**
 * The checkout shell shared by every booking flow: a main column next to a sticky
 * order-summary sidebar (Preisübersicht + submit), collapsing to a bottom sticky bar
 * (`StickySubmitBar`) on mobile so price and submit are always reachable without
 * scrolling.
 *
 * `equipment` (pool mode, used by session/rental/priority checkout): the main column
 * renders a session summary card plus the shared-pool ticket-type/gear/lift-preference
 * pickers. Without it, the main column renders whatever `mainContent` the caller
 * supplies instead (e.g. a coupon-value picker) — the sidebar/submit mechanics stay
 * identical either way.
 *
 * `pricing` gives the base rows/total for whatever's being booked (session price,
 * ticket price, coupon value, ...). In pool mode this component appends its own
 * gear-surcharge rows on top, priced live from the backend addon catalog, so callers
 * never need to know about board/wetsuit pricing themselves.
 *
 * The Gutscheincode field only renders when `onCouponApplied` is supplied — pages
 * whose price has its own rules (VIP tickets, coupon vouchers) simply omit it.
 */
export function BookingPricePreview({
   partySize,
   onPartySizeChange,
   partySizeMax,
   equipment,
   liftPreference,
   onLiftPreferenceChange,
   description,
   sessionInfo,
   beforeTickets,
   pricing,
   mainContent,
   submitting,
   submitLabel,
   error,
   onSubmit,
   onCouponApplied,
}: Props) {
   const { t } = useTranslation();
   const [internalLiftPref, setInternalLiftPref] =
      useState<LiftPref>("regular");
   const liftPref = liftPreference ?? internalLiftPref;
   const setLiftPref = onLiftPreferenceChange ?? setInternalLiftPref;
   const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
      null,
   );
   const [couponOpen, setCouponOpen] = useState(false);
   const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("ON_SITE");
   const addonPrices = useAddonPrices();

   const poolMode = equipment !== undefined;

   const beginnerBoardCount = poolMode ? equipment!.pool.beginnerBoardCount : 0;
   const proBoardCount = poolMode ? equipment!.pool.proBoardCount : 0;
   const wetsuitCount = poolMode ? equipment!.pool.wetsuitCount : 0;
   const coachingCount = poolMode ? equipment!.pool.coachingCount : 0;
   const foilCount = poolMode ? equipment!.pool.foilCount : 0;

   const boardExtra =
      proBoardCount * addonPrices.boardPro +
      beginnerBoardCount * addonPrices.boardBeginner;
   const wetsuitExtra = wetsuitCount * addonPrices.wetsuit;
   const coachingExtra = coachingCount * addonPrices.coaching;
   const foilExtra = foilCount * addonPrices.foil;
   const gearTotal = boardExtra + wetsuitExtra + coachingExtra + foilExtra;
   const subtotal = pricing.total + gearTotal;
   const discountAmt = appliedCoupon ? appliedCoupon.discount : 0;
   const total = subtotal - discountAmt;

   function applyCoupon(coupon: AppliedCoupon | null) {
      setAppliedCoupon(coupon);
      onCouponApplied?.(coupon, {
         ticketAmount: pricing.total,
         orderTotal: subtotal,
      });
   }

   const rows = [
      ...pricing.rows,
      ...(proBoardCount > 0
         ? [
              {
                 label: t("booking.pricing.proBoard", { count: proBoardCount }),
                 value: `+€${addonPrices.boardPro * proBoardCount}`,
              },
           ]
         : []),
      ...(beginnerBoardCount > 0
         ? [
              {
                 label: t("booking.pricing.beginnerBoard", {
                    count: beginnerBoardCount,
                 }),
                 value: `+€${addonPrices.boardBeginner * beginnerBoardCount}`,
              },
           ]
         : []),
      ...(wetsuitCount > 0
         ? [
              {
                 label: t("booking.pricing.wetsuit", { count: wetsuitCount }),
                 value: `+€${addonPrices.wetsuit * wetsuitCount}`,
              },
           ]
         : []),
      ...(coachingCount > 0
         ? [
              {
                 label: t("booking.pricing.coaching", { count: coachingCount }),
                 value: `+€${addonPrices.coaching * coachingCount}`,
              },
           ]
         : []),
      ...(foilCount > 0
         ? [
              {
                 label: t("booking.pricing.foil", { count: foilCount }),
                 value: `+€${addonPrices.foil * foilCount}`,
              },
           ]
         : []),
      ...(discountAmt > 0
         ? [
              {
                 label: t("booking.pricing.coupon", {
                    code: appliedCoupon!.code,
                 }),
                 value: `−€${discountAmt}`,
                 highlight: true,
              },
           ]
         : []),
   ];

   const promoSlot = onCouponApplied ? (
      appliedCoupon || couponOpen ? (
         <CouponCodeField
            applied={appliedCoupon}
            onApplied={applyCoupon}
            onCleared={() => applyCoupon(null)}
            ticketAmount={pricing.total}
            orderTotal={subtotal}
         />
      ) : (
         <button
            type="button"
            onClick={() => setCouponOpen(true)}
            className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/70 transition-colors"
         >
            <Tag className="w-3.5 h-3.5" /> {t("booking.coupon.addLink")}
         </button>
      )
   ) : undefined;

   const summary = (
      <PriceBreakdownCard
         rows={rows}
         total={total}
         ticketCount={poolMode ? equipment!.pool.ticketCount : undefined}
         promoSlot={promoSlot}
         partySize={partySize}
         onPartySizeChange={onPartySizeChange}
         partySizeMax={partySizeMax}
         paymentMethod={poolMode ? paymentMethod : undefined}
         onPaymentMethodChange={poolMode ? setPaymentMethod : undefined}
         submitting={submitting}
         submitLabel={submitLabel}
         error={error}
         formId={FORM_ID}
         onSubmit={onSubmit}
      />
   );

   return (
      <div className="pb-20 lg:pb-0">
         <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5 lg:gap-6 items-start">
            <div className="space-y-4 min-w-0">
               {poolMode ? (
                  <>
                     <TopSummaryCard
                        description={description}
                        typeLabel={sessionInfo?.typeLabel}
                        durationLabel={sessionInfo?.durationLabel}
                        spotsLeft={sessionInfo?.spotsLeft}
                        capacity={sessionInfo?.capacity}
                        employees={sessionInfo?.employees}
                     />
                     {beforeTickets}
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                        <EquipmentPoolCard
                           pool={equipment!.pool}
                           ownBoardCount={equipment!.ownBoardCount}
                           addonPrices={addonPrices}
                           onAdjustBoard={equipment!.adjustBoard}
                           onAdjustOwnBoard={equipment!.adjustOwnBoard}
                           onAdjustWetsuit={equipment!.adjustWetsuit}
                           onAdjustCoaching={equipment!.adjustCoaching}
                           onAdjustFoil={equipment!.adjustFoil}
                        />
                        <LiftPreferenceCard
                           liftPref={liftPref}
                           onLiftPrefChange={setLiftPref}
                        />
                     </div>
                  </>
               ) : (
                  mainContent
               )}
            </div>
            <div className="lg:sticky lg:top-24">
               {poolMode && (
                  <div className="mb-4">
                     <TicketTypeCard
                        pool={equipment!.pool}
                        adultCount={equipment!.adultCount}
                        maxTicketCount={equipment!.maxTicketCount}
                        onAdjustChildCount={equipment!.adjustChildCount}
                        onSetTicketCount={equipment!.setTicketCount}
                     />
                  </div>
               )}
               {summary}
            </div>
         </div>

         <StickySubmitBar
            total={total}
            submitting={submitting}
            submitLabel={submitLabel}
            formId={FORM_ID}
         />
      </div>
   );
}
