import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { getObstacles, getTricks } from "./park-setup.data";
import { useTranslation } from "react-i18next";
import type { TrickLevel } from "./park-setup.data";
import {
   Badge,
   Card,
   Container,
   SectionHeader,
   Tabs,
} from "../../../components/ui";
import { cn } from "../../../utils/cn";
import { useObstacleImages } from "./use-obstacle-images";

const LEVELS: TrickLevel[] = ["beginner", "intermediate", "pro"];

export default function ParkSetup() {
   const [activeLevel, setActiveLevel] = useState<TrickLevel>("beginner");
   const obstacleImages = useObstacleImages();

   const { t } = useTranslation();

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
                        className="overflow-hidden flex flex-col"
                     >
                        <div className="relative h-44 bg-muted overflow-hidden">
                           <img
                              src={obstacle.img}
                              alt={obstacle.alt}
                              className="w-full h-full object-cover object-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:scale-105"
                           />

                           <Badge
                              variant={
                                 obstacle.levelVariant === "accent"
                                    ? "accent"
                                    : "neutral"
                              }
                              className={cn(
                                 "absolute top-3 right-3",
                                 obstacle.levelVariant === "dark" &&
                                    "bg-primary text-primary-foreground",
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
               className="mb-10 mt-12"
               eyebrow={t("homepage.parkSetup.label")}
               title={t("homepage.parkSetup.title")}
               titleClassName="mt-3"
            />

            {/* Level tabs */}
            <Tabs
               aria-label={t("homepage.parkSetup.title")}
               value={activeLevel}
               onValueChange={(id) => setActiveLevel(id as TrickLevel)}
               className="[&>[role=tablist]]:justify-center-safe"
               tabs={LEVELS.map((level) => ({
                  id: level,
                  label: t(`homepage.parkSetup.levels.${level}`),
                  content: (
                     <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {tricks[level].map((trick, i) => (
                           <Card
                              key={trick.name}
                              className="p-6 flex flex-col gap-3"
                           >
                              <div className="flex items-start justify-between gap-2">
                                 <span className="font-display text-2xl font-extrabold text-primary/50 tabular-nums">
                                    {String(i + 1).padStart(2, "0")}
                                 </span>

                                 <Badge className="tabular-nums">
                                    {trick.time}
                                 </Badge>
                              </div>

                              <h3 className="section-heading-sm">
                                 {trick.name}
                              </h3>

                              <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                                 {trick.desc}
                              </p>

                              <div className="flex items-center gap-1.5 text-primary text-xs font-bold mt-auto pt-2">
                                 <ChevronRight className="w-3.5 h-3.5" />
                                 {t("homepage.parkSetup.watchTutorial")}
                              </div>
                           </Card>
                        ))}
                     </div>
                  ),
               }))}
            />
         </Container>
      </section>
   );
}
