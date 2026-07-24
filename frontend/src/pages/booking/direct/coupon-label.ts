import { formatEuroAmount } from "../../../utils/currency";
import type { CouponResponse } from "./coupon-dto";

export function couponLabel(coupon: CouponResponse): string {
   if (coupon.type === "VIP_PERCENTAGE") {
      return `${coupon.percentageOff ?? 33}% Rabatt auf 1 Ticket · mehrfach einlösbar`;
   }
   return `${formatEuroAmount(coupon.remainingValue ?? 0)} von ${formatEuroAmount(coupon.originalValue ?? 0)} übrig`;
}
