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
   return (
      <>
         <div className="grid grid-cols-3 gap-2.5 mb-3">
            {[
               {
                  value: "none" as BoardChoice,
                  label: "Eigenes Board",
                  sub: "Selbst mitbringen",
                  price: null,
               },
               {
                  value: "beginner" as BoardChoice,
                  label: "Beginner Board",
                  sub: `+€${GEAR_PRICES.boardBeginner} Aufpreis`,
                  price: `+€${GEAR_PRICES.boardBeginner}`,
               },
               {
                  value: "pro" as BoardChoice,
                  label: "Pro Board",
                  sub: `+€${GEAR_PRICES.boardPro} Aufpreis`,
                  price: `+€${GEAR_PRICES.boardPro}`,
               },
            ].map(({ value, label, sub, price }) => {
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
               <p className="text-sm font-bold text-foreground">Neoprenanzug</p>
               <p className="text-xs text-muted-foreground">
                  +€{GEAR_PRICES.wetsuit} · Alle Größen verfügbar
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
