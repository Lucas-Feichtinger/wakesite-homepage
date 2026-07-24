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
         color: "bg-sky-50 border-sky-200",
      },
      {
         ...stats[1],
         icon: Heart,
         color: "bg-orange-50 border-orange-200",
      },
      {
         ...stats[2],
         icon: Trophy,
         color: "bg-blue-50 border-blue-200",
      },
      {
         ...stats[3],
         icon: Users,
         color: "bg-green-50 border-green-200",
      },
   ];

   return (
      <section className="bg-white py-20">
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
                  {cards.map(({ stat, label, icon: Icon, color }) => (
                     <StatCard
                        key={stat}
                        variant="tile"
                        icon={Icon}
                        stat={stat}
                        label={label}
                        className={color}
                     />
                  ))}
               </div>
            </div>
         </Container>
      </section>
   );
}
