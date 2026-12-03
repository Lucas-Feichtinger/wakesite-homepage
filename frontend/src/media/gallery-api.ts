import api, { apiBaseUrl, apiRequest } from "../utils/app-api";
import type {
   GalleryCategory,
   GalleryImageResponse,
   GalleryImageUpdateRequest,
} from "./gallery-dto";

export function assetUrl(filePath: string): string {
   return `${apiBaseUrl}${filePath}`;
}

export const galleryApi = {
   async get(category?: GalleryCategory): Promise<GalleryImageResponse[]> {
      return apiRequest(
         api.get<GalleryImageResponse[]>("/gallery", {
            params: category ? { category } : undefined,
         }),
         "errors.requestFailed",
      );
   },

   async upload(params: {
      file: File;
      category: GalleryCategory;
      slotKey?: string;
      title?: string;
      altText?: string;
      sortOrder?: number;
   }): Promise<GalleryImageResponse> {
      const formData = new FormData();
      formData.append("file", params.file);
      formData.append("category", params.category);
      if (params.slotKey) formData.append("slotKey", params.slotKey);
      if (params.title) formData.append("title", params.title);
      if (params.altText) formData.append("altText", params.altText);
      if (params.sortOrder !== undefined)
         formData.append("sortOrder", String(params.sortOrder));

      return apiRequest(
         api.post<GalleryImageResponse>("/gallery", formData, {
            headers: { "Content-Type": undefined },
         }),
         "errors.requestFailed",
      );
   },

   async update(
      id: string,
      request: GalleryImageUpdateRequest,
   ): Promise<GalleryImageResponse> {
      return apiRequest(
         api.put<GalleryImageResponse>(`/gallery/${id}`, request),
         "errors.requestFailed",
      );
   },

   async remove(id: string): Promise<void> {
      await apiRequest(api.delete(`/gallery/${id}`), "errors.requestFailed");
   },
};
