import { useTranslation } from "react-i18next";
import type { TicketType } from "../price-order-dto";
import { formLabelClassName } from "../../../../components/ui";

type Props = {
   ticketType: TicketType;
   onTicketTypeChange: (value: TicketType) => void;
   priceAdult: string;
   priceChild: string;
};

export function VipTicketTypePicker({
   ticketType,
   onTicketTypeChange,
   priceAdult,
   priceChild,
}: Props) {
   const { t } = useTranslation();

   return (
      <div>
         <label className={`${formLabelClassName("muted")} block mb-1.5`}>
            {t("booking.direct.ticketType")}
         </label>
         <div className="grid grid-cols-2 gap-2.5">
            {(["ADULT", "CHILD"] as TicketType[]).map((type) => {
               const active = ticketType === type;
               return (
                  <button
                     key={type}
                     type="button"
                     onClick={() => onTicketTypeChange(type)}
                     aria-pressed={active}
                     className={`focus-ring min-h-11 text-left border-2 border-line p-3 transition-colors ${
                        active
                           ? "bg-secondary shadow-hard-sm"
                           : "bg-card hover:bg-secondary/60"
                     }`}
                  >
                     <p className="font-display text-base font-black text-foreground">
                        {type === "ADULT"
                           ? t("booking.ticketGearCard.adult")
                           : t("booking.ticketGearCard.child")}
                     </p>
                     <p className="font-display text-lg font-black text-primary mt-1.5">
                        {type === "ADULT" ? priceAdult : priceChild}
                     </p>
                  </button>
               );
            })}
         </div>
      </div>
   );
}
