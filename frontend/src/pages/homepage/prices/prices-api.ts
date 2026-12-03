import api, { apiRequest } from "../../../utils/app-api";
import type {
   PriceCreateRequest,
   PriceResponse,
   PriceUpdateRequest,
} from "./prices-dto";

export const pricesApi = {
   async get(): Promise<PriceResponse[]> {
      return apiRequest(
         api.get<PriceResponse[]>("/prices"),
         "errors.requestFailed",
      );
   },

   async update(
      id: string,
      request: PriceUpdateRequest,
   ): Promise<PriceResponse> {
      return apiRequest(
         api.put<PriceResponse>(`/prices/${id}`, request),
         "errors.requestFailed",
      );
   },

   async create(request: PriceCreateRequest): Promise<PriceResponse> {
      return apiRequest(
         api.post<PriceResponse>("/prices", request),
         "errors.requestFailed",
      );
   },

   async remove(id: string): Promise<void> {
      await apiRequest(api.delete(`/prices/${id}`), "errors.requestFailed");
   },
};
