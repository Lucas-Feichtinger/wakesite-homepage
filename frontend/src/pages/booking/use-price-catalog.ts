import { useEffect, useState } from "react";
import i18n from "../../utils/i18n";
import { pricesApi } from "../homepage/prices/prices-api";
import type { PriceResponse } from "../homepage/prices/prices-dto";

/**
 * Loads the price catalog once on mount; callers pick entries by id/code themselves.
 * `error` is a display-ready message (server text or the generic `errors.requestFailed`).
 */
export function usePriceCatalog() {
   const [prices, setPrices] = useState<PriceResponse[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      let active = true;

      pricesApi
         .get()
         .then((items) => {
            if (active) setPrices(items);
         })
         .catch((err: unknown) => {
            if (active) {
               setError(
                  err instanceof Error
                     ? err.message
                     : i18n.t("errors.requestFailed"),
               );
            }
         })
         .finally(() => {
            if (active) setLoading(false);
         });

      return () => {
         active = false;
      };
   }, []);

   return { prices, loading, error };
}
