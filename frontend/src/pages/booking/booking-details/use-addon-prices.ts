import { useEffect, useState } from "react";
import { addonPriceApi } from "../../homepage/prices/addon-price-api";
import { parseEuroAmount } from "../../../utils/currency";

export type AddonPrices = {
   boardBeginner: number;
   boardPro: number;
   wetsuit: number;
   coaching: number;
   foil: number;
   rentalExtraHour: number;
};

const ZERO_PRICES: AddonPrices = {
   boardBeginner: 0,
   boardPro: 0,
   wetsuit: 0,
   coaching: 0,
   foil: 0,
   rentalExtraHour: 0,
};

/** Live gear/rental-hour surcharge prices, sourced from the backend's internal addon-config products. */
export function useAddonPrices(): AddonPrices {
   const [prices, setPrices] = useState<AddonPrices>(ZERO_PRICES);

   useEffect(() => {
      let active = true;

      addonPriceApi
         .get()
         .then((items) => {
            if (!active) return;
            const byCode = Object.fromEntries(
               items.map((item) => [item.code, parseEuroAmount(item.amount)]),
            );
            setPrices({
               boardBeginner: byCode.GEAR_BOARD_BEGINNER ?? 0,
               boardPro: byCode.GEAR_BOARD_PRO ?? 0,
               wetsuit: byCode.GEAR_WETSUIT ?? 0,
               coaching: byCode.COACHING ?? 0,
               foil: byCode.GEAR_FOIL ?? 0,
               rentalExtraHour: byCode.RENTAL_EXTRA_HOUR ?? 0,
            });
         })
         .catch(() => {
            /* surcharge amounts are supplementary — keep the zeroed defaults on failure */
         });

      return () => {
         active = false;
      };
   }, []);

   return prices;
}
