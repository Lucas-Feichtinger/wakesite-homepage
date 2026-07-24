import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Badge } from "../../../components/ui";
import { cn } from "../../../utils/cn";
import { resolveBookingPath } from "../../booking/booking-routing";
import type { PriceResponse } from "./prices-dto";

type PriceListProps = {
   packages: PriceResponse[];
};

export function PriceList({ packages }: PriceListProps) {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const [showFullList, setShowFullList] = useState(false);

   if (packages.length === 0) return null;

   return (
      <div className="mt-10">
         <button
            onClick={() => setShowFullList((open) => !open)}
            className="mx-auto flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 transition-colors"
         >
            {showFullList
               ? t("homepage.prices.hideFullList")
               : t("homepage.prices.viewFullList")}
            <ChevronDown
               className={cn(
                  "w-4 h-4 transition-transform",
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
                        <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground border-b border-border">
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
                              className="cursor-pointer hover:bg-secondary/60 transition-colors"
                           >
                              <td className="py-4 pr-4 align-top">
                                 <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-bold text-foreground">
                                       {pkg.name}
                                    </span>
                                    {pkg.hours && (
                                       <Badge className="px-2 py-0.5 bg-secondary text-muted-foreground">
                                          {pkg.hours}
                                       </Badge>
                                    )}
                                 </div>
                                 <p className="hidden md:block text-muted-foreground mt-1 max-w-xl truncate">
                                    {pkg.description}
                                 </p>
                              </td>
                              <td className="py-4 px-4 align-top text-right font-bold text-foreground whitespace-nowrap">
                                 {pkg.priceChild}
                              </td>
                              <td className="py-4 pl-4 align-top text-right font-bold text-foreground whitespace-nowrap">
                                 {pkg.priceAdult}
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
