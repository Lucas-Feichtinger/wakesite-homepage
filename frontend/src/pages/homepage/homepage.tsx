import { useEffect, useState } from "react";
import {
   Trophy,
   Heart,
   ArrowRight,
   Check,
   Wind,
   Users,
   Droplet,
} from "lucide-react";
import Testimonials from "./components/testimonials";
import FindUs from "./components/find-us";
import Prices from "./prices/prices";
import Gallery from "./components/gallery";
import ParkSetup from "./components/park-setup";
import Introduction from "./components/introduction";
import NewsEvents from "./news-events/news-events";
import { useTranslation } from "react-i18next";
import { Button, Container, StatCard } from "../../components/ui";
import { assetUrl, galleryApi } from "../../media/gallery-api";

const FALLBACK_HERO_IMAGE =
   "https://images.unsplash.com/photo-1683767106109-0cd8006f9b3f?w=1600&h=1000&fit=crop&auto=format";

export default function Homepage() {
   const [email, setEmail] = useState("");
   const [subscribed, setSubscribed] = useState(false);
   const [heroImage, setHeroImage] = useState(FALLBACK_HERO_IMAGE);
   const { t } = useTranslation();

   useEffect(() => {
      galleryApi
         .get("HERO")
         .then((images) => {
            if (images[0]) setHeroImage(assetUrl(images[0].filePath));
         })
         .catch(() => {});
   }, []);

   const handleSubscribe = (e: React.FormEvent) => {
      e.preventDefault();
      if (email) setSubscribed(true);
   };

   const stats = t("homepage.hero.stats", {
      returnObjects: true,
   }) as { label: string }[];

   const statCards = [
      { ...stats[0], icon: Users },
      { ...stats[1], icon: Droplet },
      { ...stats[2], icon: Trophy },
      { ...stats[3], icon: Heart },
   ];

   return (
      <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
         {/* ── HERO ────────────────────────────────────────────────── */}
         <section
            id="about"
            className="relative flex items-end pb-24 pt-16 bg-sky-900"
         >
            {/* Background image */}
            <img
               src={heroImage}
               alt={t("homepage.hero.imageAlt")}
               className="absolute inset-0 w-full h-full object-cover object-center"
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-linear-to-t from-sky-950/90 via-sky-900/40 to-sky-800/10" />

            {/* Diagonal color band */}
            <div
               className="absolute inset-0"
               style={{
                  background:
                     "linear-gradient(135deg, rgba(11,79,138,0.55) 0%, transparent 60%)",
               }}
            />

            <Container className="relative z-10 w-full">
               <div className="max-w-3xl">
                  <span className="section-eyebrow text-orange-400 mb-4">
                     {t("homepage.hero.label")}
                  </span>

                  <h1 className="hero-heading text-white mb-6 leading-none">
                     {t("homepage.hero.titleLine1")}
                     <br />
                     {t("homepage.hero.titleLine2")}{" "}
                     <span className="hero-heading text-orange-400">
                        {t("homepage.hero.titleHighlight")}
                     </span>
                  </h1>

                  <p className="text-sky-100 text-lg md:text-xl max-w-xl mb-10 leading-relaxed font-medium">
                     {t("homepage.hero.description")}
                  </p>

                  <div className="flex flex-wrap gap-4">
                     <Button
                        href="/booking-calendar"
                        className="text-base px-8 py-4 active:scale-95"
                     >
                        {t("homepage.hero.primaryButton")}
                        <ArrowRight className="w-5 h-5" />
                     </Button>

                     <Button
                        href="#learn"
                        variant="ghost"
                        className="text-base px-8 py-4"
                     >
                        {t("homepage.hero.secondaryButton")}
                     </Button>
                  </div>
               </div>

               {/* Floating stat chips */}
               <div className="flex flex-wrap gap-4 mt-14">
                  {statCards.map(({ icon: Icon, label }) => (
                     <StatCard key={label} icon={Icon} label={label} />
                  ))}
               </div>
            </Container>

            {/* Scroll cue */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/50 text-xs font-mono">
               <span>{t("homepage.hero.scroll")}</span>
               <div className="w-px h-8 bg-white/30" />
            </div>
         </section>

         {/* ── WHY WAKE ────────────────────────────────────────────── */}
         <Introduction></Introduction>

         {/* ── NEWS & EVENTS ────────────────────────────────────────── */}
         <NewsEvents></NewsEvents>

         {/* ── LEARN THE TRICKS ────────────────────────────────────── */}
         <ParkSetup></ParkSetup>

         {/* ── SESSIONS / PACKAGES ─────────────────────────────────── */}
         <Prices></Prices>

         {/* ── GALLERY ─────────────────────────────────────────────── */}
         <Gallery></Gallery>

         {/* ── HOW TO FIND US ──────────────────────────────────────── */}
         <FindUs></FindUs>

         {/* ── TESTIMONIALS ────────────────────────────────────────── */}
         <Testimonials></Testimonials>

         {/* ── CTA / NEWSLETTER ────────────────────────────────────── */}
         <section className="relative py-28 px-5 overflow-hidden bg-primary">
            <img
               src="https://images.unsplash.com/photo-1746860104840-e3813ae6dc7f?w=1600&h=600&fit=crop&auto=format"
               alt="Golden sunset rippling across a lake"
               className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-linear-to-br from-primary/80 to-sky-950/90" />

            <div className="relative z-10 max-w-2xl mx-auto text-center">
               <Wind className="w-10 h-10 text-orange-400 mx-auto mb-5" />
               <h2
                  className="font-display text-white mb-4"
                  style={{
                     fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                     fontWeight: 900,
                     lineHeight: 1.05,
                  }}
               >
                  CATCH THE LATEST
                  <br />
                  TIPS & SESSION DROPS
               </h2>
               <p className="text-sky-200 text-base mb-10 max-w-md mx-auto">
                  Join 3,200+ riders and families. Get trick tutorials, seasonal
                  deals, and weekend session alerts straight to your inbox.
               </p>

               {subscribed ? (
                  <div className="flex items-center justify-center gap-3 bg-white/15 border border-white/30 rounded-full px-8 py-4 text-white font-bold text-base">
                     <Check className="w-5 h-5 text-orange-400" />
                     You&apos;re in! See you on the water.
                  </div>
               ) : (
                  <form
                     onSubmit={handleSubscribe}
                     className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
                  >
                     <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                        className="flex-1 bg-white/15 backdrop-blur-sm border border-white/30 text-white placeholder:text-sky-300 rounded-full px-6 py-3.5 text-sm outline-none focus:border-white/60 transition-colors"
                     />
                     <Button
                        type="submit"
                        className="text-sm px-7 py-3.5 shrink-0"
                     >
                        Join the Crew
                     </Button>
                  </form>
               )}
            </div>
         </section>
      </div>
   );
}
