import { useState } from "react";
import type { FormEvent } from "react";
import { Tag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";
import { CARD_SHADOW, GEAR_PRICES, LIFT_PRICES } from "./booking-shared";
import type { BoardChoice, LiftPref, PriceKind, TicketGear } from "./booking-shared";
import { SectionTitle } from "./section-title";
import { GearPicker } from "./gear-picker";
import { TicketGearCard } from "./ticket-gear-card";
import { LiftPreferenceCard } from "./lift-preference-card";
import { EquipmentPoolCard } from "./equipment-pool-card";
import { TicketTypeCard } from "./ticket-type-card";
import { TopSummaryCard } from "./top-summary-card";
import { CouponCodeField } from "./coupon-code-field";
import type { AppliedCoupon } from "./coupon-code-field";
import type { PaymentMethod } from "./payment-method-picker";
import { PriceBreakdownCard } from "./price-breakdown-card";
import { StickySubmitBar } from "./sticky-submit-bar";
import type { EquipmentPool } from "../use-equipment-pool";
import type { Employee } from "../models/session-calendar-entry";

const FORM_ID = "checkout-form";

export type { BoardChoice, LiftPref, PriceKind, TicketGear } from "./booking-shared";

type EquipmentPoolProps = {
   pool: EquipmentPool;
   ownBoardCount: number;
   adultCount: number;
   adjustChildCount: (delta: 1 | -1) => void;
   adjustBoard: (kind: "beginner" | "pro", delta: 1 | -1) => void;
   adjustOwnBoard: (delta: 1 | -1) => void;
   adjustWetsuit: (delta: 1 | -1) => void;
};

type SessionInfo = {
   typeLabel?: string;
   durationLabel?: string;
   spotsLeft?: number;
   capacity?: number;
   employees?: Employee[];
};

type Props = {
   kind: PriceKind;
   partySize?: number;
   onPartySizeChange?: (value: number) => void;
   partySizeMax?: number;
   ticketsGear?: TicketGear[];
   onTicketGearChange?: (index: number, patch: Partial<TicketGear>) => void;
   equipment?: EquipmentPoolProps;
   liftPreference?: LiftPref;
   onLiftPreferenceChange?: (value: LiftPref) => void;
   description?: string;
   sessionInfo?: SessionInfo;
   directPricing?: { rows: { label: string; value: string }[]; total: number };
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
 * The checkout card: a decorative Lift-Preference/Gear price preview (local state,
 * never sent to the backend — real payment isn't implemented yet) plus a real
 * coupon-code field (validated against the backend), followed by the contact form
 * and submit button that actually create the booking. The applied coupon is
 * surfaced to the parent via `onCouponApplied` so it can be included in the
 * booking request.
 *
 * Two equipment modes:
 * - `equipment` (pool mode, used by real session/rental checkout): a session
 *   summary card + shared-pool gear/lift picker sit in a main column next to a
 *   sticky order-summary sidebar (Preisübersicht + Gutschein + submit), which
 *   collapses to a bottom sticky bar (`StickySubmitBar`) on mobile so price and
 *   submit are always reachable without scrolling.
 * - `ticketsGear`/`onTicketGearChange` (legacy per-ticket mode, used by direct
 *   product purchases like Priority): repeats a board/wetsuit picker once per
 *   ticket, standalone (no Lift-Präferenz), above the same summary card.
 *
 * When `directPricing` is supplied, the Lift-Präferenz, Ausrüstung, and Gutscheincode
 * sections are hidden entirely and the Preisübersicht card renders the given rows/total
 * instead of the computed lift/gear/discount breakdown — used for products (VIP ticket,
 * Gutschein) where those decorative sections don't apply.
 */
export function BookingPricePreview({
   kind,
   partySize,
   onPartySizeChange,
   partySizeMax,
   ticketsGear,
   onTicketGearChange,
   equipment,
   liftPreference,
   onLiftPreferenceChange,
   description,
   sessionInfo,
   directPricing,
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
   const [board, setBoard] = useState<BoardChoice>("beginner");
   const [wetsuit, setWetsuit] = useState(false);
   const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
      null,
   );
   const [couponOpen, setCouponOpen] = useState(false);
   const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("ON_SITE");

   const isDirect = directPricing !== undefined;
   const poolMode = equipment !== undefined;
   const perTicketMode =
      ticketsGear !== undefined && onTicketGearChange !== undefined;
   const gearList: TicketGear[] = perTicketMode
      ? ticketsGear!
      : [{ board, wetsuit }];

   const beginnerBoardCount = poolMode
      ? equipment!.pool.beginnerBoardCount
      : gearList.filter((t) => t.board === "beginner").length;
   const proBoardCount = poolMode
      ? equipment!.pool.proBoardCount
      : gearList.filter((t) => t.board === "pro").length;
   const wetsuitCount = poolMode
      ? equipment!.pool.wetsuitCount
      : gearList.filter((t) => t.wetsuit).length;

   const basePrice = LIFT_PRICES[kind];
   const boardExtra =
      proBoardCount * GEAR_PRICES.boardPro +
      beginnerBoardCount * GEAR_PRICES.boardBeginner;
   const wetsuitExtra = wetsuitCount * GEAR_PRICES.wetsuit;
   const subtotal = basePrice + boardExtra + wetsuitExtra;
   const discountAmt = appliedCoupon ? appliedCoupon.discount : 0;
   const total = isDirect ? directPricing!.total : subtotal - discountAmt;

   function applyCoupon(coupon: AppliedCoupon | null) {
      setAppliedCoupon(coupon);
      onCouponApplied?.(coupon, { ticketAmount: basePrice, orderTotal: subtotal });
   }

   const rows = isDirect
      ? directPricing!.rows
      : [
           {
              label:
                 kind === "exclusive"
                    ? t("booking.pricing.exclusiveLiftRental")
                    : t("booking.pricing.sharedSession"),
              value: `€${basePrice}`,
           },
           ...(proBoardCount > 0
              ? [
                   {
                      label: t("booking.pricing.proBoard", { count: proBoardCount }),
                      value: `+€${GEAR_PRICES.boardPro * proBoardCount}`,
                   },
                ]
              : []),
           ...(beginnerBoardCount > 0
              ? [
                   {
                      label: t("booking.pricing.beginnerBoard", {
                         count: beginnerBoardCount,
                      }),
                      value: `+€${GEAR_PRICES.boardBeginner * beginnerBoardCount}`,
                   },
                ]
              : []),
           ...(wetsuitCount > 0
              ? [
                   {
                      label: t("booking.pricing.wetsuit", { count: wetsuitCount }),
                      value: `+€${GEAR_PRICES.wetsuit * wetsuitCount}`,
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

   const legacyEquipment = perTicketMode ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
         {ticketsGear!.map((ticket, i) => (
            <TicketGearCard
               key={i}
               index={i}
               ticket={ticket}
               onChange={(patch) => onTicketGearChange!(i, patch)}
            />
         ))}
      </div>
   ) : (
      <GearPicker
         board={board}
         wetsuit={wetsuit}
         onBoardChange={setBoard}
         onWetsuitChange={setWetsuit}
      />
   );

   const promoSlot = !isDirect ? (
      appliedCoupon || couponOpen ? (
         <CouponCodeField
            applied={appliedCoupon}
            onApplied={applyCoupon}
            onCleared={() => applyCoupon(null)}
            ticketAmount={basePrice}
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
         {poolMode ? (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 lg:gap-8 items-start">
               <div className="space-y-6 min-w-0">
                  <TopSummaryCard
                     description={description}
                     typeLabel={sessionInfo?.typeLabel}
                     durationLabel={sessionInfo?.durationLabel}
                     spotsLeft={sessionInfo?.spotsLeft}
                     capacity={sessionInfo?.capacity}
                     employees={sessionInfo?.employees}
                  />
                  <TicketTypeCard
                     pool={equipment!.pool}
                     adultCount={equipment!.adultCount}
                     onAdjustChildCount={equipment!.adjustChildCount}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                     <EquipmentPoolCard
                        pool={equipment!.pool}
                        ownBoardCount={equipment!.ownBoardCount}
                        onAdjustBoard={equipment!.adjustBoard}
                        onAdjustOwnBoard={equipment!.adjustOwnBoard}
                        onAdjustWetsuit={equipment!.adjustWetsuit}
                     />
                     <LiftPreferenceCard
                        liftPref={liftPref}
                        onLiftPrefChange={setLiftPref}
                     />
                  </div>
               </div>
               <div className="lg:sticky lg:top-24">{summary}</div>
            </div>
         ) : (
            <div className="space-y-6">
               {perTicketMode && (
                  <Card className={`p-6 sm:p-8 ${CARD_SHADOW}`}>
                     <SectionTitle>{t("booking.equipment.title")}</SectionTitle>
                     {legacyEquipment}
                  </Card>
               )}
               {summary}
            </div>
         )}

         <StickySubmitBar
            total={total}
            submitting={submitting}
            submitLabel={submitLabel}
            formId={FORM_ID}
         />
      </div>
   );
}
