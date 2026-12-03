import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Badge } from "../../../components/ui";
import { formatEuroAmount, parseEuroAmount } from "../../../utils/currency";
import { cn } from "../../../utils/cn";
import { resolveBookingPath } from "../../booking/booking-routing";
import type { PriceResponse } from "./prices-dto";

type PriceListProps = {
   packages: PriceResponse[];
};

export function PriceList({ packages }: PriceListProps) {
   const { t, i18n } = useTranslation();
   const navigate = useNavigate();
   const [showFullList, setShowFullList] = useState(false);

   if (packages.length === 0) return null;

   return (
      <div className="mt-10">
         <button
            onClick={() => setShowFullList((open) => !open)}
            type="button"
            aria-expanded={showFullList}
            className="focus-ring mx-auto flex min-h-11 items-center gap-2 px-2 font-display text-lg font-bold uppercase tracking-wide text-primary underline-offset-4 hover:underline"
         >
            {showFullList
               ? t("homepage.prices.hideFullList")
               : t("homepage.prices.viewFullList")}
            <ChevronDown
               className={cn(
                  "w-4 h-4 motion-safe:transition-transform",
                  showFullList && "rotate-180",
               )}
            />
         </button>

         {showFullList && (
            <div className="mt-8">
               {/* Mobile: table-style headers with stacked rows so every field stays visible without horizontal scrolling */}

               {/* Desktop/tablet: full table */}
               <div className=" overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                     <thead>
                        <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground border-b-2 border-line">
                           <th className="py-3 pr-4 font-bold">
                              {t("homepage.prices.ticket")}
                           </th>
                           <th className="py-3 px-4 font-bold text-right">
                              {t("homepage.prices.children")}
                           </th>
                           <th className="py-3 pl-4 font-bold text-right">
                              {t("homepage.prices.adults")}
                           </th>
                           <th className="py-3 pl-2" aria-hidden="true" />
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-border">
                        {packages.map((pkg) => (
                           <tr
                              key={pkg.id}
                              onClick={() => navigate(resolveBookingPath(pkg))}
                              className="cursor-pointer hover:bg-secondary transition-colors"
                           >
                              <td className="py-4 pr-4 align-top">
                                 <div className="flex items-center gap-2 flex-wrap">
                                    <button
                                       type="button"
                                       onClick={(e) => {
                                          e.stopPropagation();
                                          navigate(resolveBookingPath(pkg));
                                       }}
                                       className="focus-ring text-left font-bold text-foreground"
                                    >
                                       {pkg.name}
                                    </button>
                                    {pkg.hours && (
                                       <Badge className="tabular-nums">
                                          {pkg.hours}
                                       </Badge>
                                    )}
                                 </div>
                                 <p className="hidden md:block text-muted-foreground mt-1 max-w-xl truncate">
                                    {pkg.description}
                                 </p>
                              </td>
                              <td className="py-4 px-4 align-top text-right font-bold text-foreground whitespace-nowrap tabular-nums">
                                 {pkg.priceChild
                                    ? formatEuroAmount(
                                         parseEuroAmount(pkg.priceChild),
                                         i18n.language,
                                      )
                                    : "-"}
                              </td>
                              <td className="py-4 pl-4 align-top text-right font-bold text-foreground whitespace-nowrap tabular-nums">
                                 {pkg.priceAdult
                                    ? formatEuroAmount(
                                         parseEuroAmount(pkg.priceAdult),
                                         i18n.language,
                                      )
                                    : "-"}
                              </td>
                              <td className="py-4 pl-2 align-top">
                                 <ChevronRight className="w-4 h-4 text-muted-foreground" />
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         )}
      </div>
   );
}
