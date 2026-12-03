import { useTranslation } from "react-i18next";
import { formatEuroAmount } from "../../../../utils/currency";
import { formLabelClassName } from "../../../../components/ui";

const COUPON_VALUES = [20, 50, 100] as const;

type Props = {
   value: number;
   onChange: (value: number) => void;
};

export function CouponValuePicker({ value, onChange }: Props) {
   const { t } = useTranslation();

   return (
      <div>
         <label className={`${formLabelClassName("muted")} block mb-1.5`}>
            {t("booking.direct.value")}
         </label>
         <div className="grid grid-cols-3 gap-2.5">
            {COUPON_VALUES.map((amount) => {
               const active = value === amount;
               return (
                  <button
                     key={amount}
                     type="button"
                     onClick={() => onChange(amount)}
                     aria-pressed={active}
                     className={`focus-ring min-h-11 text-left border-2 border-line p-3 transition-colors ${
                        active
                           ? "bg-secondary shadow-hard-sm"
                           : "bg-card hover:bg-secondary/60"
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
