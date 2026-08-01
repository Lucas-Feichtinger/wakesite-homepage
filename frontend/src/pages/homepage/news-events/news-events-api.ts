import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import i18n from "../../../utils/i18n";
import type {
   NewsEventCreateRequest,
   NewsEventResponse,
   NewsEventUpdateRequest,
} from "./news-events-dto";

export const newsEventsApi = {
   async get(): Promise<NewsEventResponse[]> {
      try {
         const response = await api.get<NewsEventResponse[]>("/news-events");
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async create(request: NewsEventCreateRequest): Promise<NewsEventResponse> {
      try {
         const response = await api.post<NewsEventResponse>("/news-events", request);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async update(id: string, request: NewsEventUpdateRequest): Promise<NewsEventResponse> {
      try {
         const response = await api.put<NewsEventResponse>(`/news-events/${id}`, request);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async remove(id: string): Promise<void> {
      try {
         await api.delete(`/news-events/${id}`);
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },
};
