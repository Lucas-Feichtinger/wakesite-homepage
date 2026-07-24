type Props = {
   count: number;
   max: number;
   onChange: (value: number) => void;
};

export function TicketCountStepper({ count, max, onChange }: Props) {
   return (
      <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm border border-white/25 rounded-2xl pl-4 pr-3 py-2.5">
         <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-200">
               Anzahl Tickets
            </p>
            <p className="text-[10px] text-sky-300/80">max. {max}</p>
         </div>
         <div className="flex items-center gap-2">
            <button
               type="button"
               onClick={() => onChange(count - 1)}
               disabled={count <= 1}
               className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30 text-white font-black text-lg flex items-center justify-center transition-colors"
            >
               −
            </button>
            <span className="w-6 text-center font-display text-xl font-black text-white">
               {count}
            </span>
            <button
               type="button"
               onClick={() => onChange(count + 1)}
               disabled={count >= max}
               className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-30 text-white font-black text-lg flex items-center justify-center transition-colors"
            >
               +
            </button>
         </div>
      </div>
   );
}
