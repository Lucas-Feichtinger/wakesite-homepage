import type { PriceResponse } from "../homepage/prices/prices-dto";

const CALENDAR_SESSION_TYPE_BY_NAME: Record<string, string> = {
   Anfängerkurs: "BEGINNER",
   "Pro Coaching": "ADVANCED",
   Abendkarte: "EVENING",
   "Sommer Camp": "CAMP",
};

export function resolveBookingPath(
   price: Pick<PriceResponse, "id" | "name" | "bookingType">,
): string {
   if (price.bookingType === "RENTAL") {
      return "/booking-calendar?mode=rental";
   }

   if (price.bookingType === "DIRECT") {
      if (price.name === "VIP-Ticket") {
         return `/book/vip/${price.id}`;
      }
      if (price.name === "Gutschein") {
         return `/book/coupon/${price.id}`;
      }
      if (price.name === "15 min Priority") {
         return `/book/prio/${price.id}`;
      }
      return `/book/direct/${price.id}`;
   }

   const sessionType = CALENDAR_SESSION_TYPE_BY_NAME[price.name];
   return sessionType
      ? `/booking-calendar?type=${sessionType}`
      : "/booking-calendar";
}
