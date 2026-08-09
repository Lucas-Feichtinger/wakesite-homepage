import { CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Card } from "../../../components/ui";

type SummaryRow = {
   label: string;
   value: string;
};

type Props = {
   message: string;
   rows: SummaryRow[];
};

export function BookingConfirmation({ message, rows }: Props) {
   const { t } = useTranslation();

   return (
      <Card className="p-8 sm:p-10 text-center">
         <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
         </div>
         <h2 className="font-display text-3xl font-black text-foreground mb-2">
            {t("booking.confirmation.title")}
         </h2>
         <p className="text-muted-foreground text-sm mb-8">{message}</p>

         <div className="bg-secondary rounded-2xl p-5 text-left text-sm space-y-2 mb-8">
            {rows.map((row) => (
               <div key={row.label} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="font-semibold text-foreground text-right">
                     {row.value}
                  </span>
               </div>
            ))}
         </div>

         <Button href="/" rounded="full" className="px-8 py-3.5 text-sm">
            {t("booking.confirmation.backHome")}
         </Button>
      </Card>
   );
}
