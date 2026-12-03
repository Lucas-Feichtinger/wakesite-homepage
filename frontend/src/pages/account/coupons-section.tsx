import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Tag } from "lucide-react";
import { Button, Badge, Card, EmptyState, Skeleton } from "../../components/ui";
import { resolveBookingPath } from "../booking/booking-routing";
import { couponApi } from "../booking/direct/coupon-api";
import type { CouponResponse } from "../booking/direct/coupon-dto";
import { couponLabel } from "../booking/direct/coupon-label";
import { pricesApi } from "../homepage/prices/prices-api";
import type { PriceResponse } from "../homepage/prices/prices-dto";
import { SectionError } from "./section-status";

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
      <Card className="p-6">
         <h2 className="section-heading-sm mb-4">
            {t("account.coupons.title")}
         </h2>

         {loading ? (
            <div role="status">
               <span className="sr-only">{t("auth.loading")}</span>
               <Skeleton className="h-16 w-full" aria-busy="true" />
            </div>
         ) : failed ? (
            <SectionError />
         ) : coupons.length === 0 ? (
            <EmptyState
               icon={<Tag className="h-7 w-7" />}
               title={t("account.coupons.emptyTitle")}
               text={t("account.coupons.empty")}
               action={
                  vipPrice && (
                     <Button href={resolveBookingPath(vipPrice)} variant="primary">
                        {t("account.coupons.bookVip")}
                     </Button>
                  )
               }
            />
         ) : (
            <div className="space-y-3">
               {coupons.map((coupon) => (
                  <div
                     key={coupon.code}
                     className={`flex flex-wrap items-center justify-between gap-3 border-(length:--frame) border-line bg-card p-4 ${
                        coupon.status === "EXHAUSTED" ? "opacity-50" : ""
                     }`}
                  >
                     <div className="min-w-0">
                        <p className="font-display text-lg tabular-nums text-foreground break-all">
                           {coupon.code}
                        </p>
                        <p className="text-xs text-muted-foreground">
                           {couponLabel(coupon)}
                        </p>
                     </div>
                     {coupon.status === "EXHAUSTED" ? (
                        <Badge variant="status" status="full" className="shrink-0">
                           {t("account.coupons.exhausted")}
                        </Badge>
                     ) : (
                        <div className="flex flex-wrap items-center gap-3">
                           <Badge variant="status" status="free">
                              {t("account.coupons.statusActive")}
                           </Badge>
                           {coupon.type === "VIP_PERCENTAGE" && vipPrice && (
                              <Button
                                 href={resolveBookingPath(vipPrice)}
                                 variant="primary"
                                 size="sm"
                              >
                                 {t("account.coupons.bookVip")}
                              </Button>
                           )}
                        </div>
                     )}
                  </div>
               ))}
            </div>
         )}
      </Card>
   );
}
