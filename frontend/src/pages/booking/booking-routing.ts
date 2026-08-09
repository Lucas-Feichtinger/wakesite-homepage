import type { PriceResponse } from "../homepage/prices/prices-dto";

export function resolveBookingPath(
   price: Pick<PriceResponse, "id" | "code" | "bookingType">,
): string {
   if (price.code === "RENTAL") {
      return "/booking-calendar?mode=rental";
   }

   if (price.bookingType === "DIRECT") {
      if (price.code === "VIP_TICKET") {
         return "/book/voucher?ticket=vip";
      }
      if (price.code === "GIFT_VOUCHER") {
         return "/book/voucher";
      }
      if (price.code === "PRIORITY") {
         return `/book/prio/${price.id}`;
      }
      return `/book/direct/${price.id}`;
   }

   return `/booking-calendar?type=${price.code}`;
}
