import { Info } from "lucide-react";
import { Card } from "../../../../components/ui";

type Props = {
   title: string;
   items: string[];
};

export function BookingDisclaimers({ title, items }: Props) {
   if (items.length === 0) return null;

   return (
      <Card variant="flat" className="p-4 sm:p-5 bg-secondary/60 border-none">
         <div className="flex items-center gap-2 mb-2.5">
            <Info className="w-4 h-4 text-muted-foreground" />
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground">
               {title}
            </p>
         </div>
         <ul className="list-disc list-inside space-y-1.5 text-sm text-muted-foreground">
            {items.map((item, index) => (
               <li key={index}>{item}</li>
            ))}
         </ul>
      </Card>
   );
}
