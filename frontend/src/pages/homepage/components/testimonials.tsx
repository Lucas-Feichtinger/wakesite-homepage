import { Star } from "lucide-react";
import { Card, Container, SectionHeader } from "../../../components/ui";

const TESTIMONIALS = [
   {
      name: "Sarah & Tom Kramer",
      role: "Family from Austin, TX",
      text: "We brought our three kids — ages 8, 11, and 14 — and every one of them was up and riding by the end of the day. The instructors made it feel completely safe and ridiculously fun. We're already planning next summer.",
      stars: 5,
      img: "https://images.unsplash.com/photo-1663627654773-d23a1750597d?w=72&h=72&fit=crop&auto=format",
      alt: "Family jumping on a dock by the lake",
   },
   {
      name: "Marcus Delgado",
      role: "Intermediate rider",
      text: "I landed my first tantrum here after three months of sessions. The coaches break every trick down frame by frame. The community cheers each other on — it's unlike anything I've experienced in another sport.",
      stars: 5,
      img: "https://images.unsplash.com/photo-1652553427090-aa9cbbcf6ba6?w=72&h=72&fit=crop&auto=format",
      alt: "Wakeboarder riding on water",
   },
   {
      name: "Lily Chen, age 12",
      role: "Beginner rider",
      text: "I was so scared at first but after 20 minutes I was crossing the wake by myself! It was the best part of my whole summer. Next time I'm going for the 180!",
      stars: 5,
      img: "https://images.unsplash.com/photo-1533395918585-3a9f567248bd?w=72&h=72&fit=crop&auto=format",
      alt: "Person jumping into lake water",
   },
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
   return (
      <section id="stories" className="py-20 bg-white">
         <Container>
            <SectionHeader
               align="center"
               className="mb-14"
               eyebrow="Stories from the Water"
               title={
                  <>
                     THE RIDE SPEAKS
                     <br />
                     FOR ITSELF.
                  </>
               }
            />

            <div className="grid md:grid-cols-3 gap-6">
               {TESTIMONIALS.map((t) => (
                  <Card
                     key={t.name}
                     className="bg-background p-7 flex flex-col gap-5"
                  >
                     <StarRow count={t.stars} />
                     <p className="text-foreground/80 text-sm leading-relaxed flex-1">
                        &ldquo;{t.text}&rdquo;
                     </p>
                     <div className="flex items-center gap-3 pt-2 border-t border-border">
                        <img
                           src={t.img}
                           alt={t.alt}
                           className="w-11 h-11 rounded-full object-cover bg-sky-100"
                        />
                        <div>
                           <p className="text-sm font-bold text-foreground">
                              {t.name}
                           </p>
                           <p className="text-xs text-muted-foreground">
                              {t.role}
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
