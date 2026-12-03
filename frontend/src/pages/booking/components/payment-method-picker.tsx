import { Banknote, CreditCard, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SectionTitle } from "./section-title";

export type PaymentMethod = "PAYPAL" | "CARD" | "ON_SITE";

const METHODS: { value: PaymentMethod; labelKey: string; icon: typeof Wallet }[] = [
   { value: "PAYPAL", labelKey: "booking.paymentMethod.paypal", icon: Wallet },
   { value: "CARD", labelKey: "booking.paymentMethod.card", icon: CreditCard },
   { value: "ON_SITE", labelKey: "booking.paymentMethod.onSite", icon: Banknote },
];

type Props = {
   value: PaymentMethod;
   onChange: (value: PaymentMethod) => void;
};

export function PaymentMethodPicker({ value, onChange }: Props) {
   const { t } = useTranslation();

   return (
      <div>
         <SectionTitle>{t("booking.paymentMethod.title")}</SectionTitle>
         <div className="grid grid-cols-3 gap-2">
            {METHODS.map(({ value: methodValue, labelKey, icon: Icon }) => {
               const active = value === methodValue;
               return (
                  <button
                     key={methodValue}
                     type="button"
                     onClick={() => onChange(methodValue)}
                     aria-pressed={active}
                     className={`flex flex-col items-center justify-center gap-1.5 border-2 min-h-16 py-3 px-2 transition-colors focus-ring ${
                        active
                           ? "border-line bg-secondary shadow-hard-sm"
                           : "border-border bg-card hover:border-line"
                     }`}
                  >
                     <Icon
                        className={`w-5 h-5 ${active ? "text-foreground" : "text-muted-foreground"}`}
                     />
                     <span className="text-xs font-bold text-foreground">
                        {t(labelKey)}
                     </span>
                  </button>
               );
            })}
         </div>
      </div>
   );
}
