import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";

import { useTranslation } from "react-i18next";
import { Badge, Button, Container, SectionHeader } from "../../../components/ui";
import { cn } from "../../../utils/cn";
import { resolveBookingPath } from "../../booking/booking-routing";
import { PriceList } from "./price-list";
import { pricesApi } from "./prices-api";
import type { PriceResponse } from "./prices-dto";

const FEATURED_PACKAGES = [
   {
      i18nKey: "liftRental",
      backendName: "Liftmiete",
      accent: "border-sky-300 bg-white",
      tagColor: "bg-sky-100 text-sky-700",
      buttonVariant: "primary" as const,
   },
   {
      i18nKey: "threeHour",
      backendName: "3 Stunden limited",
      accent: "border-orange-400 bg-orange-50",
      tagColor: "bg-orange-500 text-white",
      buttonVariant: "accent" as const,
   },
   {
      i18nKey: "priority",
      backendName: "15 min Priority",
      accent: "border-blue-300 bg-white",
      tagColor: "bg-blue-100 text-blue-700",
      buttonVariant: "primary" as const,
   },
];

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
      const backendPkg = packages.find((p) => p.name === cfg.backendName);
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
                        <div
                           key={pkg.i18nKey}
                           className={cn(
                              "relative border-2 rounded-2xl p-7 flex flex-col gap-5",
                              pkg.accent,
                              "shadow-xl scale-[1.02] md:scale-105",
                           )}
                        >
                           <div className="flex items-start justify-between gap-2">
                              <h3
                                 className="font-display text-foreground"
                                 style={{ fontSize: "1.6rem", fontWeight: 800 }}
                              >
                                 {pkg.name}
                              </h3>
                              {pkg.tag && (
                                 <Badge className={cn("px-3 py-1", pkg.tagColor)}>
                                    {pkg.tag}
                                 </Badge>
                              )}
                           </div>

                           <div>
                              <span className="text-muted-foreground text-sm mr-1">
                                 {t("homepage.prices.startingAt")}
                              </span>
                              <span className="text-foreground section-heading">
                                 {pkg.priceAdult}
                              </span>
                              {pkg.per && (
                                 <span className="text-muted-foreground text-sm ml-2">
                                    {pkg.per}
                                 </span>
                              )}
                           </div>

                           <ul className="flex flex-col gap-2.5">
                              {pkg.features.map((f) => (
                                 <li
                                    key={f}
                                    className="flex items-start gap-2.5 text-sm text-foreground/80"
                                 >
                                    <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                    {f}
                                 </li>
                              ))}
                           </ul>

                           <Button
                              onClick={() =>
                                 pkg.backendPkg &&
                                 navigate(resolveBookingPath(pkg.backendPkg))
                              }
                              variant={pkg.buttonVariant}
                              className="mt-2 py-3 px-6 text-sm"
                           >
                              {t("homepage.prices.bookNow")} <ArrowRight className="w-4 h-4" />
                           </Button>
                        </div>
                     ))}
                  </div>

                  <PriceList packages={packages} />
               </>
            )}
         </Container>
      </section>
   );
}
