import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import gallery1 from "../../../assets/homepage/gallery-1.jpg";
import gallery2 from "../../../assets/homepage/gallery-2.jpg";
import gallery3 from "../../../assets/homepage/gallery-3.jpg";
import gallery4 from "../../../assets/homepage/gallery-4.jpg";
import gallery5 from "../../../assets/homepage/gallery-5.jpg";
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
         url: gallery1,
         alt: t("homepage.gallery.images.0.alt"),
         caption: t("homepage.gallery.images.0.caption"),
         span: "row-span-2",
      },
      {
         url: gallery2,
         alt: t("homepage.gallery.images.1.alt"),
         caption: t("homepage.gallery.images.1.caption"),
         span: "",
      },
      {
         url: gallery3,
         alt: t("homepage.gallery.images.2.alt"),
         caption: t("homepage.gallery.images.2.caption"),
         span: "",
      },
      {
         url: gallery4,
         alt: t("homepage.gallery.images.3.alt"),
         caption: t("homepage.gallery.images.3.caption"),
         span: "",
      },
      {
         url: gallery5,
         alt: t("homepage.gallery.images.4.alt"),
         caption: t("homepage.gallery.images.4.caption"),
         span: "",
      },
   ];
}
