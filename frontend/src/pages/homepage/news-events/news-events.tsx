import { useEffect, useState } from "react";
import { AlertTriangle, Calendar } from "lucide-react";

import { useTranslation } from "react-i18next";
import {
   Card,
   Container,
   EmptyState,
   SectionHeader,
   Skeleton,
} from "../../../components/ui";
import { dateLocale } from "../../../utils/util-functions";
import { newsEventsApi } from "./news-events-api";
import type { NewsEventResponse } from "./news-events-dto";

function formatEventDate(isoDate: string, locale: string) {
   return new Date(isoDate).toLocaleDateString(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
   });
}

export default function NewsEvents() {
   const { t, i18n } = useTranslation();
   const [items, setItems] = useState<NewsEventResponse[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      let active = true;

      newsEventsApi
         .get()
         .then((data) => {
            if (active) setItems(data);
         })
         .catch((err) => {
            if (active) {
               setError(
                  err instanceof Error
                     ? err.message
                     : "",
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

   if (!loading && error === null && items.length === 0) {
      return null;
   }

   return (
      <section id="news" className="py-20 bg-background">
         <Container>
            <SectionHeader
               align="center"
               className="mb-14"
               eyebrow={t("homepage.newsEvents.label")}
               title={t("homepage.newsEvents.title")}
               description={t("homepage.newsEvents.description")}
               descriptionClassName="mt-3 max-w-lg mx-auto"
            />

            {loading ? (
               <div
                  className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
                  role="status"
                  aria-busy="true"
               >
                  <span className="sr-only">{t("homepage.newsEvents.loading")}</span>
                  {[0, 1, 2, 3].map((i) => (
                     <Skeleton
                        key={i}
                        className="h-64 border-2 border-line"
                     />
                  ))}
               </div>
            ) : error !== null ? (
               <EmptyState
                  icon={<AlertTriangle className="h-7 w-7" />}
                  title={t("homepage.newsEvents.loadError")}
                  text={error || t("homepage.newsEvents.loadErrorFallback")}
               />
            ) : (
               <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {items.map((item) => (
                     <Card
                        key={item.id}
                        className="overflow-hidden p-0 flex flex-col"
                     >
                        <div className="relative h-40 bg-muted">
                           <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-full h-full object-cover object-center"
                           />
                        </div>
                        <div className="p-5 flex flex-col gap-2 flex-1">
                           <span className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-primary uppercase tracking-wide tabular-nums">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatEventDate(item.eventDate, dateLocale(i18n.language))}
                           </span>
                           <h3 className="section-heading-sm leading-none">
                              {item.title}
                           </h3>
                           <p className="text-sm text-muted-foreground truncate">
                              {item.description}
                           </p>
                        </div>
                     </Card>
                  ))}
               </div>
            )}
         </Container>
      </section>
   );
}
