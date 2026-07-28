import { useTranslation } from "react-i18next";
import type { TicketGear } from "./booking-shared";
import { GearPicker } from "./gear-picker";

type Props = {
   index: number;
   ticket: TicketGear;
   onChange: (patch: Partial<TicketGear>) => void;
};

export function TicketGearCard({ index, ticket, onChange }: Props) {
   const { t } = useTranslation();

   return (
      <div className="rounded-xl border border-border p-3.5 space-y-3">
         <p className="text-xs font-bold text-foreground">
            {t("booking.ticketGearCard.ticketLabel", { index: index + 1 })}
         </p>
         <div className="grid grid-cols-2 gap-2">
            {(["ADULT", "CHILD"] as const).map((type) => {
               const active = ticket.ticketType === type;
               return (
                  <button
                     key={type}
                     type="button"
                     onClick={() => onChange({ ticketType: type })}
                     className={`rounded-lg border-2 px-2 py-1.5 text-xs font-bold transition-colors ${
                        active
                           ? "border-primary bg-secondary text-foreground"
                           : "border-border bg-white text-muted-foreground hover:border-primary/40"
                     }`}
                  >
                     {type === "ADULT"
                        ? t("booking.ticketGearCard.adult")
                        : t("booking.ticketGearCard.child")}
                  </button>
               );
            })}
         </div>
         <GearPicker
            board={ticket.board}
            wetsuit={ticket.wetsuit}
            onBoardChange={(value) => onChange({ board: value })}
            onWetsuitChange={(value) => onChange({ wetsuit: value })}
         />
      </div>
   );
}
