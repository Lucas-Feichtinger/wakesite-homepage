import api, { apiRequest } from "../../../utils/app-api";
import type { PriceOrderRequest, PriceOrderResponse } from "./price-order-dto";

export const priceOrderApi = {
   async create(request: PriceOrderRequest): Promise<PriceOrderResponse> {
      return apiRequest(
         api.post<PriceOrderResponse>("/price-orders", request),
         "errors.bookingFailed",
      );
   },
};
