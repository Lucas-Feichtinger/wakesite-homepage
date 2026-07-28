import { useTranslation } from "react-i18next";
import type { BoardChoice } from "./booking-shared";
import { GEAR_PRICES } from "./booking-shared";
import { BoardIcon } from "./board-icon";

type Props = {
   board: BoardChoice;
   wetsuit: boolean;
   onBoardChange: (value: BoardChoice) => void;
   onWetsuitChange: (value: boolean) => void;
};

export function GearPicker({
   board,
   wetsuit,
   onBoardChange,
   onWetsuitChange,
}: Props) {
   const { t } = useTranslation();

   const boardOptions = [
      {
         value: "none" as BoardChoice,
         label: t("booking.gearPicker.ownBoard"),
         sub: t("booking.gearPicker.ownBoardSub"),
         price: null,
      },
      {
         value: "beginner" as BoardChoice,
         label: t("booking.gearPicker.beginnerBoard"),
         sub: t("booking.gearPicker.surcharge", { price: GEAR_PRICES.boardBeginner }),
         price: `+€${GEAR_PRICES.boardBeginner}`,
      },
      {
         value: "pro" as BoardChoice,
         label: t("booking.gearPicker.proBoard"),
         sub: t("booking.gearPicker.surcharge", { price: GEAR_PRICES.boardPro }),
         price: `+€${GEAR_PRICES.boardPro}`,
      },
   ];

   return (
      <>
         <div className="grid grid-cols-3 gap-2.5 mb-3">
            {boardOptions.map(({ value, label, sub, price }) => {
               const active = board === value;
               return (
                  <button
                     key={value}
                     type="button"
                     onClick={() => onBoardChange(value)}
                     className={`p-2.5 rounded-xl border-2 text-left transition-colors ${
                        active
                           ? "border-primary bg-secondary"
                           : "border-border bg-white hover:border-primary/40"
                     }`}
                  >
                     <BoardIcon
                        className={`w-5 h-5 mb-1.5 ${
                           active ? "text-primary" : "text-muted-foreground"
                        }`}
                     />
                     <p className="text-xs font-bold text-foreground leading-tight">
                        {label}
                     </p>
                     <p className="text-[10px] text-muted-foreground mt-0.5">
                        {sub}
                     </p>
                     {price && (
                        <p className="text-[10px] font-bold text-primary mt-1">
                           {price}
                        </p>
                     )}
                  </button>
               );
            })}
         </div>

         <div className="flex items-center justify-between bg-white border border-border rounded-xl p-3.5">
            <div>
               <p className="text-sm font-bold text-foreground">
                  {t("booking.gearPicker.wetsuit")}
               </p>
               <p className="text-xs text-muted-foreground">
                  {t("booking.gearPicker.wetsuitSub", { price: GEAR_PRICES.wetsuit })}
               </p>
            </div>
            <button
               type="button"
               onClick={() => onWetsuitChange(!wetsuit)}
               className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${wetsuit ? "bg-primary" : "bg-muted"}`}
            >
               <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${wetsuit ? "translate-x-5" : ""}`}
               />
            </button>
         </div>
      </>
   );
}
