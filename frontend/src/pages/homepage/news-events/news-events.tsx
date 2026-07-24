import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";

import { useTranslation } from "react-i18next";
import { Card, Container, SectionHeader } from "../../../components/ui";
import { newsEventsApi } from "./news-events-api";
import type { NewsEventResponse } from "./news-events-dto";

function formatEventDate(isoDate: string) {
   return new Date(isoDate).toLocaleDateString("de-AT", {
      day: "2-digit",
      month: "short",
      year: "numeric",
   });
}

export default function NewsEvents() {
   const { t } = useTranslation();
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
                     : "Failed to load news & events",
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

   if (!loading && !error && items.length === 0) {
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
               <div className="flex justify-center py-10">
                  <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
               </div>
            ) : error ? (
               <p className="text-center text-red-600 text-sm">{error}</p>
            ) : (
               <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {items.map((item) => (
                     <Card
                        key={item.id}
                        className="overflow-hidden p-0 flex flex-col"
                     >
                        <div className="relative h-40">
                           <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-full h-full object-cover object-center"
                           />
                        </div>
                        <div className="p-5 flex flex-col gap-2 flex-1">
                           <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wide">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatEventDate(item.eventDate)}
                           </span>
                           <h3 className="font-bold text-foreground leading-snug">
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
