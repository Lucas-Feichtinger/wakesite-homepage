import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";
import { pricesApi } from "../../../homepage/prices/prices-api";
import type { PriceResponse } from "../../../homepage/prices/prices-dto";
import { resolveBookingPath } from "../../booking-routing";

const PANEL_ITEM_CODES = ["PRIORITY", "GIFT_VOUCHER", "VIP_TICKET"];

export function DirectTicketsPanel() {
   const { t } = useTranslation();
   const [items, setItems] = useState<PriceResponse[]>([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      let active = true;

      pricesApi
         .get()
         .then((data) => {
            if (active) {
               const byCode = new Map(data.map((item) => [item.code, item]));
               setItems(
                  PANEL_ITEM_CODES.map((code) => byCode.get(code)).filter(
                     (item): item is PriceResponse => item !== undefined,
                  ),
               );
            }
         })
         .catch(() => {
            /* panel is a convenience shortcut — fail silently, calendar still works */
         })
         .finally(() => {
            if (active) setLoading(false);
         });

      return () => {
         active = false;
      };
   }, []);

   if (loading || items.length === 0) return null;

   return (
      <div>
         <div className="flex items-center gap-2 mb-3">
            <Ticket className="w-4 h-4 text-primary" />
            <h2 className="font-bold text-foreground text-sm">
               {t("booking.calendar.quickAccess")}
            </h2>
         </div>

         <div className="flex flex-col gap-3">
            {items.map((item) => (
               <Link
                  key={item.id}
                  to={resolveBookingPath(item)}
                  className="flex items-center gap-3 bg-white border-2 border-border rounded-xl px-4 py-3.5 hover:border-primary hover:shadow-md transition-all"
               >
                  <div className="flex-1 min-w-0">
                     <p className="text-sm font-bold text-foreground">
                        {item.name}
                     </p>
                     <p className="text-xs text-muted-foreground truncate">
                        {item.description}
                     </p>
                  </div>
                  <span className="text-sm font-black text-primary shrink-0">
                     {item.priceAdult}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
               </Link>
            ))}
         </div>
      </div>
   );
}
