import { useEffect, useState } from "react";
import { pricesApi } from "../../homepage/prices/prices-api";
import type { PriceResponse } from "../../homepage/prices/prices-dto";

/** Fetches the catalog and resolves the Voucher (standard) and VIP Ticket (upsell) products by code. */
export function useVoucherAndVipPrices(notFoundMessage: string) {
   const [voucherPrice, setVoucherPrice] = useState<PriceResponse | null>(null);
   const [vipPrice, setVipPrice] = useState<PriceResponse | null>(null);
   const [loading, setLoading] = useState(true);
   const [loadError, setLoadError] = useState("");

   useEffect(() => {
      let active = true;

      pricesApi
         .get()
         .then((items) => {
            if (!active) return;
            const voucher =
               items.find((item) => item.code === "GIFT_VOUCHER") ?? null;
            const vip = items.find((item) => item.code === "VIP_TICKET") ?? null;
            setVoucherPrice(voucher);
            setVipPrice(vip);
            if (!voucher) setLoadError(notFoundMessage);
         })
         .catch((err) => {
            if (active) {
               setLoadError(
                  err instanceof Error ? err.message : notFoundMessage,
               );
            }
         })
         .finally(() => {
            if (active) setLoading(false);
         });

      return () => {
         active = false;
      };
   }, [notFoundMessage]);

   return { voucherPrice, vipPrice, loading, loadError };
}
