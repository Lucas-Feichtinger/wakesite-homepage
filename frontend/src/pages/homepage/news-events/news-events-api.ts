import api, { apiRequest } from "../../../utils/app-api";
import type {
   NewsEventCreateRequest,
   NewsEventResponse,
   NewsEventUpdateRequest,
} from "./news-events-dto";

export const newsEventsApi = {
   async get(): Promise<NewsEventResponse[]> {
      return apiRequest(
         api.get<NewsEventResponse[]>("/news-events"),
         "errors.requestFailed",
      );
   },

   async create(request: NewsEventCreateRequest): Promise<NewsEventResponse> {
      return apiRequest(
         api.post<NewsEventResponse>("/news-events", request),
         "errors.requestFailed",
      );
   },

   async update(
      id: string,
      request: NewsEventUpdateRequest,
   ): Promise<NewsEventResponse> {
      return apiRequest(
         api.put<NewsEventResponse>(`/news-events/${id}`, request),
         "errors.requestFailed",
      );
   },

   async remove(id: string): Promise<void> {
      await apiRequest(
         api.delete(`/news-events/${id}`),
         "errors.requestFailed",
      );
   },
};
