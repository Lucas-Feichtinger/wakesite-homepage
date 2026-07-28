import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import i18n from "../../../utils/i18n";
import type { PriceOrderRequest, PriceOrderResponse } from "./price-order-dto";

export const priceOrderApi = {
   async create(request: PriceOrderRequest): Promise<PriceOrderResponse> {
      try {
         const response = await api.post<PriceOrderResponse>(
            "/price-orders",
            request,
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, i18n.t("errors.bookingFailed")), {
            cause: error,
         });
      }
   },
};
