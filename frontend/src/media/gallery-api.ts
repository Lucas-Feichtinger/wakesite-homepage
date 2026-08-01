import api, { apiBaseUrl } from "../utils/app-api";
import { getErrorMessage } from "../utils/error-message";
import i18n from "../utils/i18n";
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
      try {
         const response = await api.get<GalleryImageResponse[]>("/gallery", {
            params: category ? { category } : undefined,
         });
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async upload(params: {
      file: File;
      category: GalleryCategory;
      slotKey?: string;
      title?: string;
      altText?: string;
      sortOrder?: number;
   }): Promise<GalleryImageResponse> {
      try {
         const formData = new FormData();
         formData.append("file", params.file);
         formData.append("category", params.category);
         if (params.slotKey) formData.append("slotKey", params.slotKey);
         if (params.title) formData.append("title", params.title);
         if (params.altText) formData.append("altText", params.altText);
         if (params.sortOrder !== undefined) formData.append("sortOrder", String(params.sortOrder));

         const response = await api.post<GalleryImageResponse>("/gallery", formData, {
            headers: { "Content-Type": undefined },
         });
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async update(id: string, request: GalleryImageUpdateRequest): Promise<GalleryImageResponse> {
      try {
         const response = await api.put<GalleryImageResponse>(`/gallery/${id}`, request);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async remove(id: string): Promise<void> {
      try {
         await api.delete(`/gallery/${id}`);
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },
};
