import { useTranslation } from "react-i18next";
import { Container, SectionHeader } from "../../../components/ui";
import { useGalleryImages } from "./use-gallery-images";

export default function Gallery() {
   const { t } = useTranslation();
   const GALLERY = useGalleryImages();

   return (
      <section id="gallery" className="py-20 bg-card">
         <Container>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
               <SectionHeader
                  eyebrow={t("homepage.gallery.label")}
                  title={
                     <>
                        {t("homepage.gallery.titleLine1")}
                        <br />
                        {t("homepage.gallery.titleLine2")}
                     </>
                  }
               />
               <p className="text-muted-foreground text-sm max-w-xs sm:text-right">
                  {t("homepage.gallery.description")}
               </p>
            </div>

            {/* Photo grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 grid-rows-2 gap-3 h-[520px] md:h-[600px]">
               {GALLERY.map((item, i) => (
                  <div
                     key={i}
                     className={`relative overflow-hidden border-2 border-line bg-muted group ${item.span}`}
                     style={i === 0 ? { gridRow: "span 2" } : {}}
                  >
                     <img
                        src={item.url}
                        alt={item.alt}
                        className="w-full h-full object-cover object-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                     />
                     {item.caption && (
                        <span className="absolute bottom-0 left-0 max-w-[90%] bg-primary text-primary-foreground font-display text-sm font-bold uppercase tracking-widest px-3 py-1">
                           {item.caption}
                        </span>
                     )}
                  </div>
               ))}
            </div>
         </Container>
      </section>
   );
}
