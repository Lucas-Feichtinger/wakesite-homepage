import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui";
import { formatEuroAmount } from "../../../utils/currency";

type Props = {
   total: number;
   submitting: boolean;
   submitLabel: string;
   formId: string;
};

/**
 * Phone-only submit bar. Height is about 5rem (12 px padding + 48 px button + safe area), so the
 * page content needs at least `pb-28` below `lg` (the page shell owns it, not BookingPricePreview).
 */
export function StickySubmitBar({
   total,
   submitting,
   submitLabel,
   formId,
}: Props) {
   const { t } = useTranslation();

   return (
      <div
         className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t-2 border-line px-4 pt-3"
         style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
         <div className="max-w-4xl mx-auto flex items-center gap-4">
            <div className="min-w-0">
               <p className="font-sans text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {t("booking.stickyBar.total")}
               </p>
               <p className="font-display text-2xl font-black text-foreground leading-none tabular-nums">
                  {formatEuroAmount(total)}
               </p>
            </div>
            <Button
               type="submit"
               form={formId}
               disabled={submitting}
               className="flex-1 min-h-12 mr-1"
            >
               {submitting
                  ? t("booking.priceBreakdown.submitting")
                  : submitLabel}
            </Button>
         </div>
      </div>
   );
}
