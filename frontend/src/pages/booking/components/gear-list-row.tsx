import type { ReactNode } from "react";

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
   return (
      <div className="flex items-center justify-between gap-3 py-3">
         <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-secondary text-primary flex items-center justify-center shrink-0">
               {icon}
            </span>
            <div className="min-w-0">
               <p className="text-sm font-bold text-foreground leading-tight">
                  {label}
               </p>
               <p className="text-[11px] text-muted-foreground">{sub}</p>
            </div>
         </div>
         <div className="flex items-center gap-2 shrink-0">
            <button
               type="button"
               onClick={onDecrement}
               disabled={decrementDisabled ?? count <= 0}
               className="w-7 h-7 rounded-full border border-border bg-white text-foreground font-black flex items-center justify-center hover:border-primary disabled:opacity-30 disabled:hover:border-border transition-colors"
            >
               −
            </button>
            <span className="w-5 text-center font-display font-black text-foreground">
               {count}
            </span>
            <button
               type="button"
               onClick={onIncrement}
               disabled={incrementDisabled}
               className="w-7 h-7 rounded-full border border-border bg-white text-foreground font-black flex items-center justify-center hover:border-primary disabled:opacity-30 disabled:hover:border-border transition-colors"
            >
               +
            </button>
         </div>
      </div>
   );
}
