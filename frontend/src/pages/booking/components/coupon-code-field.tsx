import { useEffect, useId, useState } from "react";
import { Check, Tag, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { INPUT_CLASSES } from "../../../components/ui";
import { SectionTitle } from "./section-title";
import { couponApi } from "../direct/coupon-api";
import type { CouponResponse } from "../direct/coupon-dto";
import { couponLabel } from "../direct/coupon-label";
import { formatEuroAmount } from "../../../utils/currency";

export type AppliedCoupon = {
   code: string;
   type: "VIP_PERCENTAGE" | "BALANCE";
   discount: number;
   remainingAfter?: number;
};

type Props = {
   applied: AppliedCoupon | null;
   onApplied: (coupon: AppliedCoupon) => void;
   onCleared: () => void;
   ticketAmount: number;
   orderTotal: number;
};

export function CouponCodeField({
   applied,
   onApplied,
   onCleared,
   ticketAmount,
   orderTotal,
}: Props) {
   const { t } = useTranslation();
   const errorId = useId();
   const [input, setInput] = useState("");
   const [error, setError] = useState("");
   const [checking, setChecking] = useState(false);
   const [myCoupons, setMyCoupons] = useState<CouponResponse[]>([]);

   useEffect(() => {
      let active = true;
      couponApi
         .getMine()
         .then((coupons) => {
            if (active)
               setMyCoupons(coupons.filter((c) => c.status === "ACTIVE"));
         })
         .catch(() => {
            /* the picker is a convenience — fail silently, manual entry still works */
         });
      return () => {
         active = false;
      };
   }, []);

   async function applyCode(code: string) {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return;

      setInput(normalized);
      setChecking(true);
      setError("");
      try {
         const preview = await couponApi.preview(
            normalized,
            ticketAmount,
            orderTotal,
         );
         onApplied({
            code: preview.code,
            type: preview.type,
            discount: preview.discountAmount,
            remainingAfter: preview.remainingAfter,
         });
      } catch (err) {
         onCleared();
         setError(
            err instanceof Error ? err.message : t("booking.coupon.invalid"),
         );
      } finally {
         setChecking(false);
      }
   }

   function handleClear() {
      onCleared();
      setInput("");
   }

   return (
      <div>
         <SectionTitle>{t("booking.coupon.title")}</SectionTitle>

         {myCoupons.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
               {myCoupons.map((coupon) => (
                  <button
                     key={coupon.code}
                     type="button"
                     aria-pressed={applied?.code === coupon.code}
                     onClick={() => applyCode(coupon.code)}
                     disabled={checking}
                     title={couponLabel(coupon)}
                     className={`flex items-center gap-1.5 px-3 min-h-11 border-2 text-xs font-bold font-sans tabular-nums transition-colors focus-ring disabled:opacity-60 ${
                        applied?.code === coupon.code
                           ? "bg-primary text-on-dark border-line"
                           : "bg-card text-foreground border-border hover:border-line"
                     }`}
                  >
                     <Tag className="w-3 h-3" />
                     {coupon.code}
                  </button>
               ))}
            </div>
         )}

         <div className="flex gap-2">
            <div className="relative flex-1">
               <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
               <input
                  type="text"
                  value={input}
                  onChange={(e) => {
                     setInput(e.target.value);
                     setError("");
                  }}
                  placeholder={t("booking.coupon.placeholder")}
                  aria-label={t("booking.coupon.title")}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? errorId : undefined}
                  className={`${INPUT_CLASSES} pl-9`}
               />
            </div>
            <button
               type="button"
               onClick={() => applyCode(input)}
               disabled={checking}
               className="px-4 min-h-11 bg-secondary border-2 border-line text-sm font-bold text-foreground hover:bg-muted transition-colors focus-ring disabled:opacity-60"
            >
               {t("booking.coupon.redeem")}
            </button>
         </div>
         {error && (
            <p
               id={errorId}
               role="alert"
               className="text-destructive text-xs font-semibold mt-1.5"
            >
               {error}
            </p>
         )}
         {applied && (
            <div className="flex items-center gap-2 mt-2 text-xs font-bold bg-status-free-bg text-status-free-fg border-2 border-line px-3 py-2">
               <Check className="w-3.5 h-3.5" />
               {t("booking.coupon.applied", {
                  code: applied.code,
                  amount: formatEuroAmount(applied.discount),
               })}
               {applied.type === "BALANCE" &&
                  applied.remainingAfter !== undefined && (
                     <span className="font-normal">
                        {t("booking.coupon.remaining", {
                           amount: formatEuroAmount(applied.remainingAfter),
                        })}
                     </span>
                  )}
               <button
                  type="button"
                  onClick={handleClear}
                  aria-label={t("booking.coupon.remove")}
                  className="ml-auto min-w-11 min-h-11 -my-2 -mr-3 flex items-center justify-center hover:opacity-70 focus-ring"
               >
                  <X className="w-3.5 h-3.5" />
               </button>
            </div>
         )}
      </div>
   );
}
