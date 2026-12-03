import api, { apiRequest } from "../../../utils/app-api";
import type { CouponPreviewResponse, CouponResponse } from "./coupon-dto";

export const couponApi = {
   async getMine(): Promise<CouponResponse[]> {
      return apiRequest(
         api.get<CouponResponse[]>("/coupons/mine"),
         "errors.requestFailed",
      );
   },

   async preview(
      code: string,
      ticketAmount: number,
      orderTotal: number,
   ): Promise<CouponPreviewResponse> {
      return apiRequest(
         api.post<CouponPreviewResponse>(
            `/coupons/${encodeURIComponent(code)}/preview`,
            { ticketAmount, orderTotal },
         ),
         "errors.invalidCoupon",
      );
   },
};
