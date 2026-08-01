export type GalleryCategory = "HERO" | "OBSTACLE" | "GALLERY" | "EVENT";

export type GalleryImageResponse = {
   id: string;
   category: GalleryCategory;
   slotKey: string | null;
   title: string | null;
   altText: string | null;
   filePath: string;
   sortOrder: number;
};

export type GalleryImageUpdateRequest = {
   slotKey: string | null;
   title: string | null;
   altText: string | null;
   sortOrder: number;
};
