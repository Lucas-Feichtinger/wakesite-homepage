import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "react-i18next";
import { Container, SectionHeader } from "../../../components/ui";
import { resolveBookingPath } from "../../booking/booking-routing";
import { PriceList } from "./price-list";
import { pricesApi } from "./prices-api";
import type { PriceResponse } from "./prices-dto";
import { FEATURED_PACKAGES } from "./prices.data";
import { FeaturedPriceCard } from "./featured-price-card";

export default function Prices() {
   const { t } = useTranslation();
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
               setError(err instanceof Error ? err.message : "Failed to load prices");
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
         priceAdult: backendPkg?.priceAdult ?? "-",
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
               <div className="flex justify-center py-10">
                  <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
               </div>
            ) : error ? (
               <p className="text-center text-red-600 text-sm">{error}</p>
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
