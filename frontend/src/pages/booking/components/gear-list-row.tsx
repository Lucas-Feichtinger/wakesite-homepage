import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type Props = {
   icon: ReactNode;
   label: string;
   sub: string;
   count: number;
   onIncrement: () => void;
   onDecrement: () => void;
   incrementDisabled?: boolean;
   decrementDisabled?: boolean;
};

const STEPPER_CLASSES =
   "w-11 h-11 border-2 border-line bg-card text-foreground font-black flex items-center justify-center hover:bg-secondary focus-ring disabled:opacity-30 disabled:hover:bg-card transition-colors";

export function GearListRow({
   icon,
   label,
   sub,
   count,
   onIncrement,
   onDecrement,
   incrementDisabled,
   decrementDisabled,
}: Props) {
   const { t } = useTranslation();
   return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
         <div className="flex items-center gap-3 min-w-[9rem] flex-1">
            <span className="w-9 h-9 rounded-full border-2 border-line bg-secondary text-foreground flex items-center justify-center shrink-0">
               {icon}
            </span>
            <div className="flex-1">
               <p className="text-sm font-bold text-foreground leading-tight">
                  {label}
               </p>
               <p className="text-xs text-muted-foreground">{sub}</p>
            </div>
         </div>
         <div className="flex items-center gap-2 ml-auto shrink-0">
            <button
               type="button"
               onClick={onDecrement}
               aria-label={t("booking.gear.decrease", { item: label })}
               disabled={decrementDisabled ?? count <= 0}
               className={STEPPER_CLASSES}
            >
               −
            </button>
            <span className="w-6 text-center font-display font-black text-foreground tabular-nums">
               {count}
            </span>
            <button
               type="button"
               onClick={onIncrement}
               aria-label={t("booking.gear.increase", { item: label })}
               disabled={incrementDisabled}
               className={STEPPER_CLASSES}
            >
               +
            </button>
         </div>
      </div>
   );
}
