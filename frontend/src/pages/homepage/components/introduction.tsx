import { Zap, Trophy, Heart, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Container, StatCard } from "../../../components/ui";

export default function Introduction() {
   const { t } = useTranslation();

   const stats = t("homepage.introduction.stats", {
      returnObjects: true,
   }) as { stat: string; label: string }[];

   const cards = [
      {
         ...stats[0],
         icon: Zap,
      },
      {
         ...stats[1],
         icon: Heart,
      },
      {
         ...stats[2],
         icon: Trophy,
      },
      {
         ...stats[3],
         icon: Users,
      },
   ];

   return (
      <section className="bg-card py-20">
         <Container>
            <div className="grid md:grid-cols-2 gap-12 items-center">
               <div>
                  <span className="section-eyebrow">
                     {t("homepage.introduction.label")}
                  </span>

                  <h2 className="section-heading mt-3 mb-6 leading-tight">
                     {t("homepage.introduction.titleLine1")}
                     <br />
                     <span className="section-heading text-primary">
                        {t("homepage.introduction.titleLine2")}
                     </span>
                  </h2>

                  <p className="text-muted-foreground text-base leading-relaxed max-w-lg">
                     {t("homepage.introduction.description")}
                  </p>
               </div>

               {/* Stats grid */}
               <div className="grid grid-cols-2 gap-4">
                  {cards.map(({ stat, label, icon: Icon }) => (
                     <StatCard
                        key={stat}
                        variant="tile"
                        icon={Icon}
                        stat={stat}
                        label={label}
                     />
                  ))}
               </div>
            </div>
         </Container>
      </section>
   );
}
