import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import {
   Container,
   EmptyState,
   SectionHeader,
   Skeleton,
} from "../../../components/ui";
import { formatEuroAmount, parseEuroAmount } from "../../../utils/currency";
import { resolveBookingPath } from "../../booking/booking-routing";
import { PriceList } from "./price-list";
import { pricesApi } from "./prices-api";
import type { PriceResponse } from "./prices-dto";
import { FEATURED_PACKAGES } from "./prices.data";
import { FeaturedPriceCard } from "./featured-price-card";

export default function Prices() {
   const { t, i18n } = useTranslation();
   const navigate = useNavigate();
   const [packages, setPackages] = useState<PriceResponse[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      let active = true;

      pricesApi
         .get()
         .then((data) => {
            if (active) setPackages(data);
         })
         .catch((err) => {
            if (active) {
               setError(err instanceof Error ? err.message : "");
            }
         })
         .finally(() => {
            if (active) setLoading(false);
         });

      return () => {
         active = false;
      };
   }, []);

   const featured = FEATURED_PACKAGES.map((cfg) => {
      const backendPkg = packages.find((p) => p.code === cfg.backendCode);
      return {
         ...cfg,
         name: t(`homepage.prices.packages.${cfg.i18nKey}.name`),
         per: t(`homepage.prices.packages.${cfg.i18nKey}.per`),
         tag: t(`homepage.prices.packages.${cfg.i18nKey}.tag`),
         features: t(`homepage.prices.packages.${cfg.i18nKey}.features`, {
            returnObjects: true,
         }) as string[],
         priceAdult: backendPkg?.priceAdult
            ? formatEuroAmount(
                 parseEuroAmount(backendPkg.priceAdult),
                 i18n.language,
              )
            : "-",
         backendPkg,
      };
   });

   return (
      <section id="sessions" className="py-20 bg-background">
         <Container>
            <SectionHeader
               align="center"
               className="mb-14"
               eyebrow={t("homepage.prices.label")}
               title={t("homepage.prices.title")}
               description={t("homepage.prices.description")}
               descriptionClassName="mt-3 max-w-lg mx-auto"
            />

            {loading ? (
               <div
                  className="grid md:grid-cols-3 gap-6"
                  role="status"
                  aria-busy="true"
               >
                  <span className="sr-only">
                     {t("homepage.prices.loading")}
                  </span>
                  {[0, 1, 2].map((i) => (
                     <Skeleton key={i} className="h-72 border-2 border-line" />
                  ))}
               </div>
            ) : error !== null ? (
               <EmptyState
                  icon={<AlertTriangle className="h-7 w-7" />}
                  title={t("homepage.prices.loadError")}
                  text={error || t("homepage.prices.loadErrorFallback")}
               />
            ) : (
               <>
                  <div className="grid md:grid-cols-3 gap-6 items-start">
                     {featured.map((pkg) => (
                        <FeaturedPriceCard
                           key={pkg.i18nKey}
                           pkg={pkg}
                           startingAtLabel={t("homepage.prices.startingAt")}
                           bookNowLabel={t("homepage.prices.bookNow")}
                           onBook={() =>
                              pkg.backendPkg &&
                              navigate(resolveBookingPath(pkg.backendPkg))
                           }
                        />
                     ))}
                  </div>

                  <PriceList packages={packages} />
               </>
            )}
         </Container>
      </section>
   );
}
