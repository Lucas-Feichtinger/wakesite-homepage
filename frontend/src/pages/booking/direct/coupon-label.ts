import i18n from "../../../utils/i18n";
import { formatEuroAmount } from "../../../utils/currency";
import type { CouponResponse } from "./coupon-dto";

export function couponLabel(coupon: CouponResponse): string {
   if (coupon.type === "VIP_PERCENTAGE") {
      return i18n.t("booking.direct.couponLabelVip", {
         percent: coupon.percentageOff ?? 33,
      });
   }
   return i18n.t("booking.direct.couponLabelBalance", {
      remaining: formatEuroAmount(coupon.remainingValue ?? 0),
      original: formatEuroAmount(coupon.originalValue ?? 0),
   });
}
