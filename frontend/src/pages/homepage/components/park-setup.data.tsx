import type { TFunction } from "i18next";

import park1 from "../../../assets/homepage/park-1.jpg";
import park2 from "../../../assets/homepage/park-2.jpg";
import park3 from "../../../assets/homepage/park-3.jpg";
import park4 from "../../../assets/homepage/park-4.jpg";

export type TrickLevel = "beginner" | "intermediate" | "pro";

export type Trick = {
   name: string;
   desc: string;
   time: string;
};

export type Obstacle = {
   name: string;
   desc: string;
   img: string;
   alt: string;
   level: string;
   /** Level distinction without palette colours: neutral < accent < dark. */
   levelVariant: "neutral" | "accent" | "dark";
};

export function getTricks(t: TFunction): Record<TrickLevel, Trick[]> {
   return {
      beginner: [
         {
            name: t("homepage.parkSetup.tricks.beginner.0.name"),
            desc: t("homepage.parkSetup.tricks.beginner.0.description"),
            time: t("homepage.parkSetup.tricks.beginner.0.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.beginner.1.name"),
            desc: t("homepage.parkSetup.tricks.beginner.1.description"),
            time: t("homepage.parkSetup.tricks.beginner.1.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.beginner.2.name"),
            desc: t("homepage.parkSetup.tricks.beginner.2.description"),
            time: t("homepage.parkSetup.tricks.beginner.2.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.beginner.3.name"),
            desc: t("homepage.parkSetup.tricks.beginner.3.description"),
            time: t("homepage.parkSetup.tricks.beginner.3.time"),
         },
      ],

      intermediate: [
         {
            name: t("homepage.parkSetup.tricks.intermediate.0.name"),
            desc: t("homepage.parkSetup.tricks.intermediate.0.description"),
            time: t("homepage.parkSetup.tricks.intermediate.0.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.intermediate.1.name"),
            desc: t("homepage.parkSetup.tricks.intermediate.1.description"),
            time: t("homepage.parkSetup.tricks.intermediate.1.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.intermediate.2.name"),
            desc: t("homepage.parkSetup.tricks.intermediate.2.description"),
            time: t("homepage.parkSetup.tricks.intermediate.2.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.intermediate.3.name"),
            desc: t("homepage.parkSetup.tricks.intermediate.3.description"),
            time: t("homepage.parkSetup.tricks.intermediate.3.time"),
         },
      ],

      pro: [
         {
            name: t("homepage.parkSetup.tricks.pro.0.name"),
            desc: t("homepage.parkSetup.tricks.pro.0.description"),
            time: t("homepage.parkSetup.tricks.pro.0.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.pro.1.name"),
            desc: t("homepage.parkSetup.tricks.pro.1.description"),
            time: t("homepage.parkSetup.tricks.pro.1.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.pro.2.name"),
            desc: t("homepage.parkSetup.tricks.pro.2.description"),
            time: t("homepage.parkSetup.tricks.pro.2.time"),
         },
         {
            name: t("homepage.parkSetup.tricks.pro.3.name"),
            desc: t("homepage.parkSetup.tricks.pro.3.description"),
            time: t("homepage.parkSetup.tricks.pro.3.time"),
         },
      ],
   };
}

export function getObstacles(t: TFunction): Obstacle[] {
   return [
      {
         name: t("homepage.parkSetup.obstacles.items.0.name"),
         desc: t("homepage.parkSetup.obstacles.items.0.description"),
         alt: t("homepage.parkSetup.obstacles.items.0.alt"),
         level: t("homepage.parkSetup.obstacles.items.0.level"),
         img: park1,
         levelVariant: "neutral",
      },
      {
         name: t("homepage.parkSetup.obstacles.items.1.name"),
         desc: t("homepage.parkSetup.obstacles.items.1.description"),
         alt: t("homepage.parkSetup.obstacles.items.1.alt"),
         level: t("homepage.parkSetup.obstacles.items.1.level"),
         img: park2,
         levelVariant: "accent",
      },
      {
         name: t("homepage.parkSetup.obstacles.items.2.name"),
         desc: t("homepage.parkSetup.obstacles.items.2.description"),
         alt: t("homepage.parkSetup.obstacles.items.2.alt"),
         level: t("homepage.parkSetup.obstacles.items.2.level"),
         img: park3,
         levelVariant: "dark",
      },
      {
         name: t("homepage.parkSetup.obstacles.items.3.name"),
         desc: t("homepage.parkSetup.obstacles.items.3.description"),
         alt: t("homepage.parkSetup.obstacles.items.3.alt"),
         level: t("homepage.parkSetup.obstacles.items.3.level"),
         img: park4,
         levelVariant: "dark",
      },
   ];
}
