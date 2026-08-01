import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Container, SectionHeader } from "../../../components/ui";
import { assetUrl, galleryApi } from "../../../media/gallery-api";
import type { GalleryImageResponse } from "../../../media/gallery-dto";

export default function Gallery() {
   const { t } = useTranslation();
   const [images, setImages] = useState<GalleryImageResponse[]>([]);

   useEffect(() => {
      galleryApi.get("GALLERY").then(setImages).catch(() => {});
   }, []);

   const FALLBACK_GALLERY = [
      {
         url: "https://images.unsplash.com/photo-1652553427090-aa9cbbcf6ba6?w=600&h=700&fit=crop&auto=format",
         alt: t("homepage.gallery.images.0.alt"),
         caption: t("homepage.gallery.images.0.caption"),
         span: "row-span-2",
      },
      {
         url: "https://images.unsplash.com/photo-1663627654773-d23a1750597d?w=600&h=340&fit=crop&auto=format",
         alt: t("homepage.gallery.images.1.alt"),
         caption: t("homepage.gallery.images.1.caption"),
         span: "",
      },
      {
         url: "https://images.unsplash.com/photo-1533395918585-3a9f567248bd?w=600&h=340&fit=crop&auto=format",
         alt: t("homepage.gallery.images.2.alt"),
         caption: t("homepage.gallery.images.2.caption"),
         span: "",
      },
      {
         url: "https://images.unsplash.com/photo-1652553426584-a5718dfb3181?w=600&h=400&fit=crop&auto=format",
         alt: t("homepage.gallery.images.3.alt"),
         caption: t("homepage.gallery.images.3.caption"),
         span: "",
      },
      {
         url: "https://images.unsplash.com/photo-1746860104840-e3813ae6dc7f?w=600&h=400&fit=crop&auto=format",
         alt: t("homepage.gallery.images.4.alt"),
         caption: t("homepage.gallery.images.4.caption"),
         span: "",
      },
   ];

   const GALLERY =
      images.length > 0
         ? images.map((image, i) => ({
              url: assetUrl(image.filePath),
              alt: image.altText ?? "",
              caption: image.title ?? "",
              span: i === 0 ? "row-span-2" : "",
           }))
         : FALLBACK_GALLERY;

   return (
      <section id="gallery" className="py-20 bg-white">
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
                     className={`relative overflow-hidden rounded-2xl bg-sky-100 group ${item.span}`}
                     style={i === 0 ? { gridRow: "span 2" } : {}}
                  >
                     <img
                        src={item.url}
                        alt={item.alt}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                     <span className="absolute bottom-3 left-3 text-white text-xs font-bold tracking-wide">
                        {item.caption}
                     </span>
                  </div>
               ))}
            </div>
         </Container>
      </section>
   );
}
