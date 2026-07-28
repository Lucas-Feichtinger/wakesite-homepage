import { useTranslation } from "react-i18next";
import type { TicketType } from "./price-order-dto";

const INPUT_CLASSES =
   "w-full rounded-xl border border-border px-4 py-3 text-sm text-foreground bg-white focus:outline-none focus:border-primary transition-colors";
const LABEL_CLASSES =
   "font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

type Props = {
   ticketType: TicketType;
   onTicketTypeChange: (value: TicketType) => void;
   priceAdult: string;
   priceChild: string;
   quantity: number;
   onQuantityChange: (value: number) => void;
   maxQuantity: number;
};

export function VipTicketQuantityPicker({
   ticketType,
   onTicketTypeChange,
   priceAdult,
   priceChild,
   quantity,
   onQuantityChange,
   maxQuantity,
}: Props) {
   const { t } = useTranslation();

   return (
      <>
         <div>
            <label className={LABEL_CLASSES}>{t("booking.direct.ticketType")}</label>
            <div className="grid grid-cols-2 gap-3">
               {(["ADULT", "CHILD"] as TicketType[]).map((type) => {
                  const active = ticketType === type;
                  return (
                     <button
                        key={type}
                        type="button"
                        onClick={() => onTicketTypeChange(type)}
                        className={`text-left rounded-xl border-2 p-3.5 transition-colors ${
                           active
                              ? "border-primary bg-secondary"
                              : "border-border bg-white hover:border-primary/40"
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

         <div>
            <label className={LABEL_CLASSES}>
               {t("booking.direct.ticketCountMax", { max: maxQuantity })}
            </label>
            <input
               type="number"
               min={1}
               max={maxQuantity}
               value={quantity}
               onChange={(e) =>
                  onQuantityChange(
                     Math.min(maxQuantity, Math.max(1, Number(e.target.value))),
                  )
               }
               className={INPUT_CLASSES}
            />
         </div>
      </>
   );
}
