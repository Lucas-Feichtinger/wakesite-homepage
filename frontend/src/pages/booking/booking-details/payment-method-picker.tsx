import { Banknote, CreditCard, Wallet } from "lucide-react";
import { SectionTitle } from "./section-title";

export type PaymentMethod = "PAYPAL" | "CARD" | "ON_SITE";

const METHODS: { value: PaymentMethod; label: string; icon: typeof Wallet }[] = [
   { value: "PAYPAL", label: "PayPal", icon: Wallet },
   { value: "CARD", label: "Visa", icon: CreditCard },
   { value: "ON_SITE", label: "Bar / Vor Ort", icon: Banknote },
];

type Props = {
   value: PaymentMethod;
   onChange: (value: PaymentMethod) => void;
};

export function PaymentMethodPicker({ value, onChange }: Props) {
   return (
      <div>
         <SectionTitle>Zahlungsmethode</SectionTitle>
         <div className="grid grid-cols-3 gap-2">
            {METHODS.map(({ value: methodValue, label, icon: Icon }) => {
               const active = value === methodValue;
               return (
                  <button
                     key={methodValue}
                     type="button"
                     onClick={() => onChange(methodValue)}
                     className={`flex flex-col items-center gap-1.5 rounded-xl border-2 py-3 px-2 transition-colors ${
                        active
                           ? "border-primary bg-secondary"
                           : "border-border bg-white hover:border-primary/40"
                     }`}
                  >
                     <Icon
                        className={`w-5 h-5 ${active ? "text-primary" : "text-muted-foreground"}`}
                     />
                     <span className="text-[11px] font-bold text-foreground">
                        {label}
                     </span>
                  </button>
               );
            })}
         </div>
      </div>
   );
}
