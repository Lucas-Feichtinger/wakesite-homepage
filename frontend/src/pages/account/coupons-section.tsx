import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Tag } from "lucide-react";
import { Button, Badge, Card } from "../../components/ui";
import { resolveBookingPath } from "../booking/booking-routing";
import { couponApi } from "../booking/direct/coupon-api";
import type { CouponResponse } from "../booking/direct/coupon-dto";
import { couponLabel } from "../booking/direct/coupon-label";
import { pricesApi } from "../homepage/prices/prices-api";
import type { PriceResponse } from "../homepage/prices/prices-dto";
import { SectionError, SectionSpinner } from "./section-status";

export function CouponsSection() {
   const { t } = useTranslation();
   const [coupons, setCoupons] = useState<CouponResponse[]>([]);
   const [loading, setLoading] = useState(true);
   const [failed, setFailed] = useState(false);
   const [vipPrice, setVipPrice] = useState<PriceResponse | null>(null);

   useEffect(() => {
      couponApi
         .getMine()
         .then(setCoupons)
         .catch(() => setFailed(true))
         .finally(() => setLoading(false));

      pricesApi
         .get()
         .then((list) =>
            setVipPrice(
               list.find((price) => price.code === "VIP_TICKET") ?? null,
            ),
         )
         .catch(() => setVipPrice(null));
   }, []);

   return (
      <Card className="bg-white p-6">
         <h2 className="section-heading-sm mb-4">
            {t("account.coupons.title")}
         </h2>

         {loading ? (
            <SectionSpinner />
         ) : failed ? (
            <SectionError />
         ) : coupons.length === 0 ? (
            <div className="flex flex-col items-center text-center gap-3 py-8">
               <Tag className="w-8 h-8 text-muted-foreground" />
               <p className="text-muted-foreground text-sm max-w-xs">
                  {t("account.coupons.empty")}
               </p>
               {vipPrice && (
                  <Button
                     href={resolveBookingPath(vipPrice)}
                     variant="primary"
                     rounded="xl"
                     className="text-sm px-6 py-3 mt-2"
                  >
                     {t("account.coupons.bookVip")}
                  </Button>
               )}
            </div>
         ) : (
            <div className="space-y-3">
               {coupons.map((coupon) => (
                  <div
                     key={coupon.code}
                     className={`flex items-center justify-between gap-3 border border-border rounded-xl p-4 ${
                        coupon.status === "EXHAUSTED" ? "opacity-50" : ""
                     }`}
                  >
                     <div>
                        <p className="font-mono text-sm font-bold text-foreground">
                           {coupon.code}
                        </p>
                        <p className="text-xs text-muted-foreground">
                           {couponLabel(coupon)}
                        </p>
                     </div>
                     {coupon.status === "EXHAUSTED" ? (
                        <Badge className="px-2.5 py-1 bg-secondary text-muted-foreground shrink-0">
                           {t("account.coupons.exhausted")}
                        </Badge>
                     ) : (
                        coupon.type === "VIP_PERCENTAGE" &&
                        vipPrice && (
                           <Button
                              href={resolveBookingPath(vipPrice)}
                              variant="primary"
                              rounded="xl"
                              className="text-xs px-4 py-2 shrink-0"
                           >
                              {t("account.coupons.bookVip")}
                           </Button>
                        )
                     )}
                  </div>
               ))}
            </div>
         )}
      </Card>
   );
}
