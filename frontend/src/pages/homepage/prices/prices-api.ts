import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import type { PriceResponse, PriceUpdateRequest } from "./prices-dto";

export const pricesApi = {
   async get(): Promise<PriceResponse[]> {
      try {
         const response = await api.get<PriceResponse[]>("/prices");
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, "Request failed"), {
            cause: error,
         });
      }
   },

   async update(id: string, request: PriceUpdateRequest): Promise<PriceResponse> {
      try {
         const response = await api.put<PriceResponse>(`/prices/${id}`, request);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, "Request failed"), {
            cause: error,
         });
      }
   },
};
