import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import i18n from "../../../utils/i18n";
import type { NewsEventResponse, NewsEventUpdateRequest } from "./news-events-dto";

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
};
