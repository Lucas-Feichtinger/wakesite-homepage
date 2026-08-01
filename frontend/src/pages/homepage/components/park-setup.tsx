import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import { getObstacles, getTricks } from "./park-setup.data";
import { useTranslation } from "react-i18next";
import type { TrickLevel } from "./park-setup.data";
import { Badge, Card, Container, SectionHeader } from "../../../components/ui";
import { cn } from "../../../utils/cn";
import { assetUrl, galleryApi } from "../../../media/gallery-api";

export default function ParkSetup() {
   const [activeLevel, setActiveLevel] = useState<TrickLevel>("beginner");
   const [obstacleImages, setObstacleImages] = useState<Record<string, string>>({});

   const { t } = useTranslation();

   useEffect(() => {
      galleryApi
         .get("OBSTACLE")
         .then((images) => {
            const map: Record<string, string> = {};
            images.forEach((image) => {
               if (image.slotKey) map[image.slotKey] = assetUrl(image.filePath);
            });
            setObstacleImages(map);
         })
         .catch(() => {});
   }, []);

   const tricks = getTricks(t);
   const obstacles = getObstacles(t).map((obstacle, index) => ({
      ...obstacle,
      img: obstacleImages[String(index)] ?? obstacle.img,
   }));

   return (
      <section id="learn" className="py-20 bg-secondary">
         <Container>
            {/* Obstacles */}
            <div className="mt-14 mb-2 text-center">
               <SectionHeader
                  as="h3"
                  align="center"
                  eyebrow={t("homepage.parkSetup.obstacles.label")}
                  title={t("homepage.parkSetup.obstacles.title")}
                  titleClassName="mt-2 mb-8"
               />

               <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {obstacles.map((obstacle) => (
                     <Card
                        key={obstacle.name}
                        className="bg-white overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                     >
                        <div className="relative h-44 bg-sky-100 overflow-hidden">
                           <img
                              src={obstacle.img}
                              alt={obstacle.alt}
                              className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                           />

                           <Badge
                              className={cn(
                                 "absolute top-3 right-3 px-2.5 py-1",
                                 obstacle.levelColor,
                              )}
                           >
                              {obstacle.level}
                           </Badge>
                        </div>

                        <div className="p-5 flex flex-col gap-2 flex-1">
                           <h4 className="section-heading-sm">
                              {obstacle.name}
                           </h4>

                           <p className="text-muted-foreground text-sm leading-relaxed">
                              {obstacle.desc}
                           </p>
                        </div>
                     </Card>
                  ))}
               </div>
            </div>

            <SectionHeader
               align="center"
               className="mb-12 mt-12"
               eyebrow={t("homepage.parkSetup.label")}
               title={t("homepage.parkSetup.title")}
               titleClassName="mt-3"
            />

            {/* Level tabs */}
            <div className="flex justify-center mb-10">
               <div className="inline-flex bg-white border border-border rounded-full p-1 gap-1">
                  {(["beginner", "intermediate", "pro"] as TrickLevel[]).map(
                     (level) => (
                        <button
                           key={level}
                           onClick={() => setActiveLevel(level)}
                           className={cn(
                              "px-6 py-2.5 rounded-full text-sm font-bold transition-all",
                              activeLevel === level
                                 ? "bg-primary text-white shadow-sm"
                                 : "text-muted-foreground hover:text-foreground",
                           )}
                        >
                           {t(`homepage.parkSetup.levels.${level}`)}
                        </button>
                     ),
                  )}
               </div>
            </div>

            {/* Trick cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
               {tricks[activeLevel].map((trick, i) => (
                  <Card
                     key={trick.name}
                     className="bg-white p-6 flex flex-col gap-3 hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                  >
                     <div className="flex items-start justify-between gap-2">
                        <span className="font-display text-2xl font-black text-primary/10">
                           {String(i + 1).padStart(2, "0")}
                        </span>

                        <Badge className="px-2.5 py-1 bg-sky-100 text-sky-700 font-mono">
                           {trick.time}
                        </Badge>
                     </div>

                     <h3 className="section-heading-sm">{trick.name}</h3>

                     <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                        {trick.desc}
                     </p>

                     <div className="flex items-center gap-1.5 text-accent text-xs font-bold mt-auto pt-2">
                        <ChevronRight className="w-3.5 h-3.5" />
                        {t("homepage.parkSetup.watchTutorial")}
                     </div>
                  </Card>
               ))}
            </div>
         </Container>
      </section>
   );
}
