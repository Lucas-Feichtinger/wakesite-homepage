import type { FormEvent, ReactNode } from "react";
import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";
import { PriceRow } from "./price-row";
import { PaymentMethodPicker } from "./payment-method-picker";
import type { PaymentMethod } from "./payment-method-picker";
import { CARD_SHADOW } from "./booking-shared";

type Row = { label: string; value: string; highlight?: boolean };

type Props = {
   rows: Row[];
   total: number;
   ticketCount?: number;
   promoSlot?: ReactNode;
   partySize?: number;
   onPartySizeChange?: (value: number) => void;
   partySizeMax?: number;
   paymentMethod?: PaymentMethod;
   onPaymentMethodChange?: (value: PaymentMethod) => void;
   submitting: boolean;
   submitLabel: string;
   error?: string;
   formId?: string;
   onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function PriceBreakdownCard({
   rows,
   total,
   ticketCount,
   promoSlot,
   partySize,
   onPartySizeChange,
   partySizeMax,
   paymentMethod,
   onPaymentMethodChange,
   submitting,
   submitLabel,
   error,
   formId,
   onSubmit,
}: Props) {
   const { t } = useTranslation();

   return (
      <Card className={`relative overflow-hidden p-6 ${CARD_SHADOW}`}>
         <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
               <p className="text-sm font-bold text-foreground">
                  {t("booking.priceBreakdown.title")}
               </p>
               {ticketCount !== undefined && (
                  <span className="text-[10px] font-bold text-primary bg-secondary px-2 py-0.5 rounded-full">
                     {t("booking.priceBreakdown.ticket", { count: ticketCount })}
                  </span>
               )}
            </div>
            <span className="text-[10px] font-bold text-accent bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full uppercase tracking-wide">
               {t("booking.priceBreakdown.preview")}
            </span>
         </div>

         <div className="space-y-2">
            {rows.map((row, i) => (
               <PriceRow
                  key={i}
                  label={row.label}
                  value={row.value}
                  highlight={row.highlight}
               />
            ))}
         </div>

         {promoSlot && <div className="mt-3">{promoSlot}</div>}

         <div className="relative my-4">
            <div className="border-t-2 border-dashed border-border" />
            <span className="absolute -left-6 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-background" />
            <span className="absolute -right-6 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-background" />
         </div>

         <div className="flex justify-between items-baseline">
            <span className="font-bold text-foreground">
               {t("booking.priceBreakdown.estimatedPrice")}
            </span>
            <span className="font-display font-black text-accent text-4xl">
               €{total}
            </span>
         </div>

         {paymentMethod && onPaymentMethodChange && (
            <div className="mt-6">
               <PaymentMethodPicker
                  value={paymentMethod}
                  onChange={onPaymentMethodChange}
               />
            </div>
         )}

         <p className="text-[11px] text-muted-foreground mt-3 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            {paymentMethod
               ? t("booking.priceBreakdown.disclaimerWithPayment")
               : t("booking.priceBreakdown.disclaimerNoPayment")}
         </p>

         <div className="border-t border-border mt-6 pt-6">
            <form id={formId} onSubmit={onSubmit} className="space-y-4">
               {partySize !== undefined && onPartySizeChange && (
                  <div>
                     <label className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">
                        {t("booking.priceBreakdown.groupSize")}
                        {partySizeMax
                           ? t("booking.priceBreakdown.groupSizeMax", {
                                max: partySizeMax,
                             })
                           : ""}
                     </label>
                     <input
                        type="number"
                        min={1}
                        max={partySizeMax}
                        value={partySize}
                        onChange={(e) => {
                           const value = Number(e.target.value);
                           onPartySizeChange(
                              partySizeMax
                                 ? Math.min(partySizeMax, Math.max(1, value))
                                 : Math.max(1, value),
                           );
                        }}
                        required
                        className="w-full rounded-xl border border-border px-4 py-3 text-sm text-foreground bg-white focus:outline-none focus:border-primary transition-colors"
                     />
                  </div>
               )}

               {error && (
                  <p className="text-sm text-red-600 font-semibold">{error}</p>
               )}

               <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-accent hover:bg-orange-600 text-white font-bold py-4 rounded-xl text-base shadow-[0_8px_20px_-6px_rgba(255,107,26,0.55)] transition-all disabled:opacity-60 disabled:shadow-none"
               >
                  {submitting ? t("booking.priceBreakdown.submitting") : submitLabel}
               </button>
            </form>
         </div>
      </Card>
   );
}
