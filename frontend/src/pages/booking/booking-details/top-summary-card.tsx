import { Card } from "../../../components/ui";
import { DescriptionBlock } from "../description-block";
import { SessionImagePlaceholder } from "./session-image-placeholder";
import { CARD_SHADOW } from "./booking-shared";

type Props = {
   description?: string;
   ticketLabel?: string;
};

export function TopSummaryCard({ description, ticketLabel = "Ticket 1" }: Props) {
   return (
      <Card className={`overflow-hidden p-0 ${CARD_SHADOW}`}>
         <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr]">
            <SessionImagePlaceholder />
            <div className="p-6 sm:p-7">
               <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-widest text-primary bg-secondary px-2.5 py-1 rounded-full mb-3">
                  {ticketLabel}
               </span>
               <DescriptionBlock description={description} />
            </div>
         </div>
      </Card>
   );
}
