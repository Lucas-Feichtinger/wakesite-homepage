import api from "../../../utils/app-api";
import { getErrorMessage } from "../../../utils/error-message";
import type { CouponPreviewResponse, CouponResponse } from "./coupon-dto";

export const couponApi = {
   async getMine(): Promise<CouponResponse[]> {
      try {
         const response = await api.get<CouponResponse[]>("/coupons/mine");
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, "Request failed"), {
            cause: error,
         });
      }
   },

   async preview(
      code: string,
      ticketAmount: number,
      orderTotal: number,
   ): Promise<CouponPreviewResponse> {
      try {
         const response = await api.post<CouponPreviewResponse>(
            `/coupons/${encodeURIComponent(code)}/preview`,
            { ticketAmount, orderTotal },
         );
         return response.data;
      } catch (error) {
         throw new Error(getErrorMessage(error, "Ungültiger Gutscheincode."), {
            cause: error,
         });
      }
   },
};
