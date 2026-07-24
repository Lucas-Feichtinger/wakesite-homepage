import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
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
         throw new Error(getErrorMessage(error, "Booking failed"), {
            cause: error,
         });
      }
   },
};
