type Props = {
   label: string;
   value: string;
   highlight?: boolean;
};

export function PriceRow({ label, value, highlight }: Props) {
   return (
      <div className="flex justify-between gap-4 font-mono text-sm">
         <span className="text-muted-foreground">{label}</span>
         <span
            className={`font-semibold ${highlight ? "text-green-600" : "text-foreground"}`}
         >
            {value}
         </span>
      </div>
   );
}
