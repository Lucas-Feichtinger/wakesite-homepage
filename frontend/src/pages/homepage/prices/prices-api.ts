import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import i18n from "../../../utils/i18n";
import type { PriceResponse, PriceUpdateRequest } from "./prices-dto";

export const pricesApi = {
   async get(): Promise<PriceResponse[]> {
      try {
         const response = await api.get<PriceResponse[]>("/prices");
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async update(id: string, request: PriceUpdateRequest): Promise<PriceResponse> {
      try {
         const response = await api.put<PriceResponse>(`/prices/${id}`, request);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },
};
