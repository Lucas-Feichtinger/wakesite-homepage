import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, Container, SectionHeader } from "../../../components/ui";

import avatar1 from "../../../assets/homepage/avatar-1.jpg";
import avatar2 from "../../../assets/homepage/avatar-2.jpg";
import avatar3 from "../../../assets/homepage/avatar-3.jpg";

const STARS = 5;

type Testimonial = {
   name: string;
   role: string;
   text: string;
   alt: string;
};

const IMAGES = [
   avatar1,
   avatar2,
   avatar3,
];

function StarRow({ count }: { count: number }) {
   return (
      <div className="flex gap-0.5">
         {Array.from({ length: count }).map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-primary text-primary" />
         ))}
      </div>
   );
}

export default function Testimonials() {
   const { t } = useTranslation();
   const testimonials = t("homepage.testimonials.items", {
      returnObjects: true,
   }) as Testimonial[];

   return (
      <section id="stories" className="py-20 bg-card">
         <Container>
            <SectionHeader
               align="center"
               className="mb-14"
               eyebrow={t("homepage.testimonials.eyebrow")}
               title={
                  <>
                     {t("homepage.testimonials.titleLine1")}
                     <br />
                     {t("homepage.testimonials.titleLine2")}
                  </>
               }
            />

            <div className="grid md:grid-cols-3 gap-6">
               {testimonials.map((item, i) => (
                  <Card
                     key={item.name}
                     className="p-7 flex flex-col gap-5"
                  >
                     <StarRow count={STARS} />
                     <p className="text-foreground text-sm leading-relaxed flex-1">
                        &ldquo;{item.text}&rdquo;
                     </p>
                     <div className="flex items-center gap-3 pt-2 border-t border-border">
                        <img
                           src={IMAGES[i]}
                           alt={item.alt}
                           className="w-11 h-11 rounded-full object-cover bg-muted border-2 border-line"
                        />
                        <div>
                           <p className="text-sm font-bold text-foreground">
                              {item.name}
                           </p>
                           <p className="text-xs text-muted-foreground">
                              {item.role}
                           </p>
                        </div>
                     </div>
                  </Card>
               ))}
            </div>
         </Container>
      </section>
   );
}
