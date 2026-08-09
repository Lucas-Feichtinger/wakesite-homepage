import type { TFunction } from "i18next";
import { formatEuroAmount } from "../../../utils/currency";

export function buildAdultChildPricingRows(
   adultPrice: number,
   childPrice: number,
   adultCount: number,
   childCount: number,
   t: TFunction,
) {
   const rows = [
      ...(adultCount > 0
         ? [
              {
                 label: t("booking.direct.adultCount", { count: adultCount }),
                 value: formatEuroAmount(adultPrice * adultCount),
              },
           ]
         : []),
      ...(childCount > 0
         ? [
              {
                 label: t("booking.direct.childCount", { count: childCount }),
                 value: formatEuroAmount(childPrice * childCount),
              },
           ]
         : []),
   ];
   const total = adultPrice * adultCount + childPrice * childCount;

   return { rows, total };
}
