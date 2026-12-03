import { useTranslation } from "react-i18next";
import { formatEuroAmount } from "../../../utils/currency";

type Props = {
   total: number;
   submitting: boolean;
   submitLabel: string;
   formId: string;
};

export function StickySubmitBar({
   total,
   submitting,
   submitLabel,
   formId,
}: Props) {
   const { t } = useTranslation();

   return (
      <div
         className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-sm border-t border-border px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(11,79,138,0.25)]"
         style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
         <div className="max-w-4xl mx-auto flex items-center gap-4">
            <div className="min-w-0">
               <p className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {t("booking.stickyBar.total")}
               </p>
               <p className="font-display text-xl font-black text-primary leading-none">
                  {formatEuroAmount(total)}
               </p>
            </div>
            <button
               type="submit"
               form={formId}
               disabled={submitting}
               className="flex-1 bg-accent hover:bg-accent/85 text-accent-foreground border-2 border-line font-bold py-3 rounded-xl text-sm shadow-hard-sm transition-all disabled:opacity-60 disabled:shadow-none"
            >
               {submitting
                  ? t("booking.priceBreakdown.submitting")
                  : submitLabel}
            </button>
         </div>
      </div>
   );
}
