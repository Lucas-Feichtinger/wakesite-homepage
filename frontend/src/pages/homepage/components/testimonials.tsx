import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, Container, SectionHeader } from "../../../components/ui";

const STARS = 5;

type Testimonial = {
   name: string;
   role: string;
   text: string;
   alt: string;
};

const IMAGES = [
   "https://images.unsplash.com/photo-1663627654773-d23a1750597d?w=72&h=72&fit=crop&auto=format",
   "https://images.unsplash.com/photo-1652553427090-aa9cbbcf6ba6?w=72&h=72&fit=crop&auto=format",
   "https://images.unsplash.com/photo-1533395918585-3a9f567248bd?w=72&h=72&fit=crop&auto=format",
];

function StarRow({ count }: { count: number }) {
   return (
      <div className="flex gap-0.5">
         {Array.from({ length: count }).map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-orange-400 text-orange-400" />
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
      <section id="stories" className="py-20 bg-white">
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
                     className="bg-background p-7 flex flex-col gap-5"
                  >
                     <StarRow count={STARS} />
                     <p className="text-foreground/80 text-sm leading-relaxed flex-1">
                        &ldquo;{item.text}&rdquo;
                     </p>
                     <div className="flex items-center gap-3 pt-2 border-t border-border">
                        <img
                           src={IMAGES[i]}
                           alt={item.alt}
                           className="w-11 h-11 rounded-full object-cover bg-sky-100"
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
