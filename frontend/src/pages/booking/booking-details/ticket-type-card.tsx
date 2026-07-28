import { Baby, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";
import { SectionTitle } from "./section-title";
import { GearListRow } from "./gear-list-row";
import { CARD_SHADOW } from "./booking-shared";
import type { EquipmentPool } from "../use-equipment-pool";

type Props = {
   pool: EquipmentPool;
   adultCount: number;
   onAdjustChildCount: (delta: 1 | -1) => void;
};

export function TicketTypeCard({ pool, adultCount, onAdjustChildCount }: Props) {
   const { t } = useTranslation();

   return (
      <Card className={`p-6 sm:p-8 ${CARD_SHADOW}`}>
         <div className="flex items-center justify-between mb-2.5">
            <SectionTitle>{t("booking.ticketType.title")}</SectionTitle>
            <span className="text-[11px] font-semibold text-muted-foreground">
               {t("booking.ticketType.totalTickets", {
                  count: pool.ticketCount,
               })}
            </span>
         </div>

         <div className="divide-y divide-border">
            <GearListRow
               icon={<User className="w-4.5 h-4.5" />}
               label={t("booking.ticketType.adults")}
               sub={t("booking.ticketType.adultsSub")}
               count={adultCount}
               onIncrement={() => onAdjustChildCount(-1)}
               onDecrement={() => onAdjustChildCount(1)}
               incrementDisabled={pool.childCount <= 0}
               decrementDisabled={adultCount <= 0}
            />
            <GearListRow
               icon={<Baby className="w-4.5 h-4.5" />}
               label={t("booking.ticketType.children")}
               sub={t("booking.ticketType.childrenSub")}
               count={pool.childCount}
               onIncrement={() => onAdjustChildCount(1)}
               onDecrement={() => onAdjustChildCount(-1)}
               incrementDisabled={pool.childCount >= pool.ticketCount}
               decrementDisabled={pool.childCount <= 0}
            />
         </div>
      </Card>
   );
}
