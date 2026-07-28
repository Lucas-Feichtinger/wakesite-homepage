import { useTranslation } from "react-i18next";
import { formatEuroAmount } from "../../../utils/currency";

const LABEL_CLASSES =
   "font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

const COUPON_VALUES = [20, 50, 100] as const;

type Props = {
   value: number;
   onChange: (value: number) => void;
};

export function CouponValuePicker({ value, onChange }: Props) {
   const { t } = useTranslation();

   return (
      <div>
         <label className={LABEL_CLASSES}>{t("booking.direct.value")}</label>
         <div className="grid grid-cols-3 gap-3">
            {COUPON_VALUES.map((amount) => {
               const active = value === amount;
               return (
                  <button
                     key={amount}
                     type="button"
                     onClick={() => onChange(amount)}
                     className={`text-left rounded-xl border-2 p-3.5 transition-colors ${
                        active
                           ? "border-primary bg-secondary"
                           : "border-border bg-white hover:border-primary/40"
                     }`}
                  >
                     <p className="font-display text-lg font-black text-primary">
                        {formatEuroAmount(amount)}
                     </p>
                  </button>
               );
            })}
         </div>
      </div>
   );
}
