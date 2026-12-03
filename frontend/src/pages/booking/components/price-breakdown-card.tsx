import type { FormEvent, ReactNode } from "react";
import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatEuroAmount } from "../../../utils/currency";
import {
   Badge,
   Button,
   Card,
   INPUT_CLASSES,
   formLabelClassName,
} from "../../../components/ui";
import { PriceRow } from "./price-row";
import { PaymentMethodPicker } from "./payment-method-picker";
import type { PaymentMethod } from "./payment-method-picker";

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
   const partySizeId = `${formId ?? "checkout"}-party-size`;

   return (
      <Card className="p-5">
         <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2">
               <p className="font-display text-lg font-bold uppercase tracking-wide text-foreground">
                  {t("booking.priceBreakdown.title")}
               </p>
               {ticketCount !== undefined && (
                  <Badge className="whitespace-nowrap">
                     {t("booking.priceBreakdown.ticket", {
                        count: ticketCount,
                     })}
                  </Badge>
               )}
            </div>
            <Badge variant="accent" className="whitespace-nowrap">
               {t("booking.priceBreakdown.preview")}
            </Badge>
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

         {promoSlot && <div className="mt-2.5">{promoSlot}</div>}

         <div className="flex justify-between items-baseline gap-4 border-t-2 border-line mt-3 pt-3">
            <span className="font-bold text-foreground">
               {t("booking.priceBreakdown.estimatedPrice")}
            </span>
            <span className="font-display font-black text-foreground text-4xl tabular-nums">
               {formatEuroAmount(total)}
            </span>
         </div>

         {paymentMethod && onPaymentMethodChange && (
            <div className="mt-4">
               <PaymentMethodPicker
                  value={paymentMethod}
                  onChange={onPaymentMethodChange}
               />
            </div>
         )}

         <p className="text-xs text-muted-foreground mt-2.5 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            {paymentMethod
               ? t("booking.priceBreakdown.disclaimerWithPayment")
               : t("booking.priceBreakdown.disclaimerNoPayment")}
         </p>

         <div className="border-t-2 border-line mt-4 pt-4">
            <form id={formId} onSubmit={onSubmit} className="space-y-3">
               {partySize !== undefined && onPartySizeChange && (
                  <div>
                     <label htmlFor={partySizeId} className={formLabelClassName()}>
                        {t("booking.priceBreakdown.groupSize")}
                        {partySizeMax
                           ? t("booking.priceBreakdown.groupSizeMax", {
                                max: partySizeMax,
                             })
                           : ""}
                     </label>
                     <input
                        id={partySizeId}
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
                        className={INPUT_CLASSES}
                     />
                  </div>
               )}

               {error && (
                  <p role="alert" className="text-sm text-destructive font-semibold">
                     {error}
                  </p>
               )}

               <Button type="submit" disabled={submitting} full size="lg">
                  {submitting
                     ? t("booking.priceBreakdown.submitting")
                     : submitLabel}
               </Button>
            </form>
         </div>
      </Card>
   );
}
