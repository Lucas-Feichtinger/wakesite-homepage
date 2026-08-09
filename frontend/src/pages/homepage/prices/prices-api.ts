import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import i18n from "../../../utils/i18n";
import type {
   PriceCreateRequest,
   PriceResponse,
   PriceUpdateRequest,
} from "./prices-dto";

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

   async create(request: PriceCreateRequest): Promise<PriceResponse> {
      try {
         const response = await api.post<PriceResponse>("/prices", request);
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },

   async remove(id: string): Promise<void> {
      try {
         await api.delete(`/prices/${id}`);
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.requestFailed")), {
            cause: error,
         });
      }
   },
};
