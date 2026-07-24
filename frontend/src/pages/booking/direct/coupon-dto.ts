export type CouponType = "VIP_PERCENTAGE" | "BALANCE";

export type CouponResponse = {
   code: string;
   type: CouponType;
   percentageOff?: number;
   originalValue?: number;
   remainingValue?: number;
   status: "ACTIVE" | "EXHAUSTED";
   createdAt: string;
};

export type CouponPreviewResponse = {
   code: string;
   type: CouponType;
   discountAmount: number;
   remainingAfter?: number;
};
