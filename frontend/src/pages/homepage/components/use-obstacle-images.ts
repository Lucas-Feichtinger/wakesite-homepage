import { useEffect, useState } from "react";
import { assetUrl, galleryApi } from "../../../media/gallery-api";

export function useObstacleImages(): Record<string, string> {
   const [obstacleImages, setObstacleImages] = useState<Record<string, string>>(
      {},
   );

   useEffect(() => {
      galleryApi
         .get("OBSTACLE")
         .then((images) => {
            const map: Record<string, string> = {};
            images.forEach((image) => {
               if (image.slotKey) map[image.slotKey] = assetUrl(image.filePath);
            });
            setObstacleImages(map);
         })
         .catch(() => {});
   }, []);

   return obstacleImages;
}
