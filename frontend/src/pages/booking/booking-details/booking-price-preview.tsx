import { useState } from "react";
import type { FormEvent } from "react";
import { Card } from "../../../components/ui";
import { CARD_SHADOW, GEAR_PRICES, LIFT_PRICES } from "./booking-shared";
import type { BoardChoice, LiftPref, PriceKind, TicketGear } from "./booking-shared";
import { SectionTitle } from "./section-title";
import { GearPicker } from "./gear-picker";
import { TicketGearCard } from "./ticket-gear-card";
import { LiftPreferenceCard } from "./lift-preference-card";
import { EquipmentPoolCard } from "./equipment-pool-card";
import { TopSummaryCard } from "./top-summary-card";
import { CouponCodeField } from "./coupon-code-field";
import type { AppliedCoupon } from "./coupon-code-field";
import type { PaymentMethod } from "./payment-method-picker";
import { PriceBreakdownCard } from "./price-breakdown-card";
import type { EquipmentPool, TicketType } from "../use-equipment-pool";

export type { BoardChoice, LiftPref, PriceKind, TicketGear } from "./booking-shared";

type EquipmentPoolProps = {
   pool: EquipmentPool;
   ownBoardCount: number;
   setTicketType: (value: TicketType) => void;
   adjustBoard: (kind: "beginner" | "pro", delta: 1 | -1) => void;
   adjustOwnBoard: (delta: 1 | -1) => void;
   adjustWetsuit: (delta: 1 | -1) => void;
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
 * - `equipment` (pool mode, used by real session/rental checkout): a top summary
 *   card (image placeholder + description + "Ticket 1" label) sits above a
 *   two-column row — Ausrüstung as a shared-pool gear list on the left,
 *   Lift-Präferenz side-by-side cards on the right.
 * - `ticketsGear`/`onTicketGearChange` (legacy per-ticket mode, used by direct
 *   product purchases like Priority): repeats a board/wetsuit picker once per
 *   ticket, standalone (no Lift-Präferenz).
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
   directPricing,
   submitting,
   submitLabel,
   error,
   onSubmit,
   onCouponApplied,
}: Props) {
   const [internalLiftPref, setInternalLiftPref] =
      useState<LiftPref>("regular");
   const liftPref = liftPreference ?? internalLiftPref;
   const setLiftPref = onLiftPreferenceChange ?? setInternalLiftPref;
   const [board, setBoard] = useState<BoardChoice>("beginner");
   const [wetsuit, setWetsuit] = useState(false);
   const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(
      null,
   );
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

   const basePrice = LIFT_PRICES[kind][liftPref];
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
                    ? "Exklusive Lift-Miete"
                    : "Gemeinsame Session",
              value: `€${basePrice}`,
           },
           ...(proBoardCount > 0
              ? [
                   {
                      label: `Pro Board${proBoardCount > 1 ? ` (${proBoardCount}x)` : ""}`,
                      value: `+€${GEAR_PRICES.boardPro * proBoardCount}`,
                   },
                ]
              : []),
           ...(beginnerBoardCount > 0
              ? [
                   {
                      label: `Beginner Board${beginnerBoardCount > 1 ? ` (${beginnerBoardCount}x)` : ""}`,
                      value: `+€${GEAR_PRICES.boardBeginner * beginnerBoardCount}`,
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
           ...(discountAmt > 0
              ? [
                   {
                      label: `Gutschein (${appliedCoupon!.code})`,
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

   return (
      <div className="space-y-6">
         {poolMode && <TopSummaryCard description={description} />}

         {poolMode && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
               <EquipmentPoolCard
                  pool={equipment!.pool}
                  ownBoardCount={equipment!.ownBoardCount}
                  onSetTicketType={equipment!.setTicketType}
                  onAdjustBoard={equipment!.adjustBoard}
                  onAdjustOwnBoard={equipment!.adjustOwnBoard}
                  onAdjustWetsuit={equipment!.adjustWetsuit}
               />
               <LiftPreferenceCard
                  kind={kind}
                  liftPref={liftPref}
                  onLiftPrefChange={setLiftPref}
               />
            </div>
         )}

         {isDirect && perTicketMode && (
            <Card className={`p-6 sm:p-8 ${CARD_SHADOW}`}>
               <SectionTitle>Ausrüstung</SectionTitle>
               {legacyEquipment}
            </Card>
         )}

         {!isDirect && (
            <div className="max-w-md">
               <Card className={`p-5 ${CARD_SHADOW}`}>
                  <CouponCodeField
                     applied={appliedCoupon}
                     onApplied={applyCoupon}
                     onCleared={() => applyCoupon(null)}
                     ticketAmount={basePrice}
                     orderTotal={subtotal}
                  />
               </Card>
            </div>
         )}

         <PriceBreakdownCard
            rows={rows}
            total={total}
            partySize={partySize}
            onPartySizeChange={onPartySizeChange}
            partySizeMax={partySizeMax}
            paymentMethod={poolMode ? paymentMethod : undefined}
            onPaymentMethodChange={poolMode ? setPaymentMethod : undefined}
            submitting={submitting}
            submitLabel={submitLabel}
            error={error}
            onSubmit={onSubmit}
         />
      </div>
   );
}
