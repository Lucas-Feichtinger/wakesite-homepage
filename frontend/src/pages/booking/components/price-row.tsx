type Props = {
   label: string;
   value: string;
   highlight?: boolean;
};

export function PriceRow({ label, value, highlight }: Props) {
   return (
      <div className="flex justify-between gap-4 text-sm">
         <span className="text-muted-foreground min-w-0 break-words">
            {label}
         </span>
         <span
            className={`font-sans tabular-nums font-semibold shrink-0 ${highlight ? "text-status-free-fg" : "text-foreground"}`}
         >
            {value}
         </span>
      </div>
   );
}
