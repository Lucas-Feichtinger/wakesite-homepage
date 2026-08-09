import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { assetUrl, galleryApi } from "../../../media/gallery-api";
import type { GalleryImageResponse } from "../../../media/gallery-dto";

export type GalleryItem = {
   url: string;
   alt: string;
   caption: string;
   span: string;
};

export function useGalleryImages(): GalleryItem[] {
   const { t } = useTranslation();
   const [images, setImages] = useState<GalleryImageResponse[]>([]);

   useEffect(() => {
      galleryApi.get("GALLERY").then(setImages).catch(() => {});
   }, []);

   if (images.length > 0) {
      return images.map((image, i) => ({
         url: assetUrl(image.filePath),
         alt: image.altText ?? "",
         caption: image.title ?? "",
         span: i === 0 ? "row-span-2" : "",
      }));
   }

   return [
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
}
