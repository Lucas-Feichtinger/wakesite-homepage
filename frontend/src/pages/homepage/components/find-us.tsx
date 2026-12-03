import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button, Card, Container, SectionHeader } from "../../../components/ui";

const MAP_EMBED_URL =
   "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2682.0097375939763!2d16.536281877426482!3d47.76186547724137!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x476c39f44453411b%3A0x670ab9d0eca22331!2sAugasse%2042%2C%207013%20Klingenbach!5e0!3m2!1sde!2sat!4v1784388949473!5m2!1sde!2sat";
const MAP_LINK_URL =
   "https://www.google.com/maps/search/?api=1&query=Augasse+42%2C+7013+Klingenbach";

// The map is click-to-load: no request goes to Google before the visitor agrees (GDPR, launch ticket L-06).
export default function FindUs() {
   const [showMap, setShowMap] = useState(false);
   const mapRef = useRef<HTMLIFrameElement>(null);
   const { t } = useTranslation();

   // The load button unmounts on click; move focus to the iframe so keyboard users keep their place.
   useEffect(() => {
      if (showMap) mapRef.current?.focus();
   }, [showMap]);

   const directions = [
      {
         from: t("homepage.findUsSection.travel.eisenstadt.from"),
         time: t("homepage.findUsSection.travel.eisenstadt.time"),
         icon: "🚗",
         detail: t("homepage.findUsSection.travel.eisenstadt.detail"),
      },
      {
         from: t("homepage.findUsSection.travel.vienna.from"),
         time: t("homepage.findUsSection.travel.vienna.time"),
         icon: "🚗",
         detail: t("homepage.findUsSection.travel.vienna.detail"),
      },
      {
         from: t("homepage.findUsSection.travel.gyor.from"),
         time: t("homepage.findUsSection.travel.gyor.time"),
         icon: "🚗",
         detail: t("homepage.findUsSection.travel.gyor.detail"),
      },
   ];

   return (
      <section id="find-us" className="py-20 bg-background">
         <Container>
            <div className="flex flex-col lg:flex-row gap-12 items-start">
               {/* Left: info */}
               <div className="lg:w-2/5 shrink-0">
                  <SectionHeader
                     eyebrow={t("homepage.findUsSection.label")}
                     title={
                        <>
                           {t("homepage.findUsSection.titleLine1")}
                           <br />
                           {t("homepage.findUsSection.titleLine2")}
                        </>
                     }
                     description={t("homepage.findUsSection.description")}
                     descriptionClassName="text-sm leading-relaxed mb-8 max-w-sm"
                  />

                  {/* Address */}
                  <Card className="p-5">
                     <p className="font-display text-sm font-bold text-muted-foreground uppercase tracking-widest mb-2">
                        {t("homepage.findUsSection.addressLabel")}
                     </p>
                     <p className="text-foreground font-bold text-base">
                        WakeSite
                     </p>
                     <p className="text-muted-foreground text-sm mt-1">
                        Augasse 42
                        <br />
                        7013 Klingenbach
                     </p>
                     <Link
                        to="https://www.openstreetmap.org/?mlat=47.7619&mlon=16.5363&zoom=15"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-primary text-sm font-bold mt-3 underline underline-offset-4 focus-ring"
                     >
                        {t("homepage.findUsSection.openInMaps")}
                        <ArrowRight className="w-3.5 h-3.5" />
                     </Link>
                  </Card>
               </div>

               {/* Right: map */}
               <div
                  className="lg:w-3/5 w-full overflow-hidden border-2 border-line shadow-hard bg-muted"
                  style={{ minHeight: "420px" }}
               >
                  {showMap ? (
                     <iframe
                        ref={mapRef}
                        title={t("homepage.findUs.mapTitle")}
                        src={MAP_EMBED_URL}
                        style={{ minHeight: "420px", border: 0 }}
                        className="w-full h-full"
                        referrerPolicy="no-referrer-when-downgrade"
                     ></iframe>
                  ) : (
                     <div
                        className="flex flex-col items-center justify-center gap-4 p-8 text-center"
                        style={{ minHeight: "420px" }}
                     >
                        <p className="text-muted-foreground text-sm max-w-sm">
                           {t("homepage.findUs.mapHint")}
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                           <Button onClick={() => setShowMap(true)}>
                              {t("homepage.findUs.mapLoad")}
                           </Button>
                           <Button
                              href={MAP_LINK_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              variant="outline"
                           >
                              {t("homepage.findUs.mapOpen")}
                           </Button>
                        </div>
                     </div>
                  )}
               </div>
            </div>

            {/* Travel times */}
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
               {directions.map(({ from, time, icon, detail }) => (
                  <div
                     key={from}
                     className="flex grow items-center gap-4 bg-card border-2 border-line px-5 py-4"
                  >
                     <span className="text-2xl">{icon}</span>
                     <div className="flex-1 min-w-0">
                        <p className="text-foreground text-sm font-bold">
                           {from}
                        </p>
                        <p className="text-muted-foreground text-xs">
                           {detail}
                        </p>
                     </div>
                     <span
                        className="font-display text-primary text-2xl font-extrabold tabular-nums shrink-0"
                     >
                        {time}
                     </span>
                  </div>
               ))}
            </div>
         </Container>
      </section>
   );
}
