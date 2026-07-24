import { useEffect, useState } from "react";
import { pricesApi } from "../../homepage/prices/prices-api";
import type { PriceResponse } from "../../homepage/prices/prices-dto";

/** Fetches the catalog and resolves a single price entry by id. */
export function usePriceLookup(priceId: string | undefined, notFoundMessage: string) {
   const [price, setPrice] = useState<PriceResponse | null>(null);
   const [loading, setLoading] = useState(true);
   const [loadError, setLoadError] = useState("");

   useEffect(() => {
      let active = true;

      pricesApi
         .get()
         .then((items) => {
            if (!active) return;
            const found = items.find((item) => item.id === priceId) ?? null;
            setPrice(found);
            if (!found) setLoadError(notFoundMessage);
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
   }, [priceId, notFoundMessage]);

   return { price, loading, loadError };
}
