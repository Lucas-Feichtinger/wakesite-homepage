import { Link } from "react-router-dom";
import { ChevronRight, Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePriceCatalog } from "../../use-price-catalog";
import { resolveBookingPath } from "../../booking-routing";

const PANEL_ITEM_CODES = ["PRIORITY", "GIFT_VOUCHER", "VIP_TICKET"];

export function DirectTicketsPanel() {
   const { t } = useTranslation();
   const { prices, loading } = usePriceCatalog();
   // panel is a convenience shortcut: on load failure `prices` stays empty and the panel hides
   const items = PANEL_ITEM_CODES.flatMap((code) =>
      prices.filter((item) => item.code === code).slice(0, 1),
   );

   if (loading || items.length === 0) return null;

   return (
      <div>
         <div className="flex items-center gap-2 mb-3">
            <Ticket className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-foreground">
               {t("booking.calendar.quickAccess")}
            </h2>
         </div>

         <div className="flex flex-col gap-2 sm:grid sm:grid-cols-3 sm:gap-3 xl:flex xl:flex-col">
            {items.map((item) => (
               <Link
                  key={item.id}
                  to={resolveBookingPath(item)}
                  className="flex min-h-11 items-center gap-2 border-2 border-line bg-card px-3 py-2 transition-shadow focus-ring motion-safe:hover:shadow-hard-sm sm:gap-3 sm:px-4 sm:py-3 xl:py-3.5"
               >
                  <div className="flex-1 min-w-0">
                     <p className="text-sm font-bold text-foreground truncate xl:whitespace-normal">
                        {item.name}
                     </p>
                     <p className="hidden text-xs text-muted-foreground truncate xl:block">
                        {item.description}
                     </p>
                  </div>
                  <span className="font-display text-lg font-bold tabular-nums text-primary shrink-0">
                     {item.priceAdult}
                  </span>
                  <ChevronRight
                     className="h-4 w-4 text-muted-foreground shrink-0"
                     aria-hidden="true"
                  />
               </Link>
            ))}
         </div>
      </div>
   );
}
