import { Baby, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";
import { SectionTitle } from "./section-title";
import { GearListRow } from "./gear-list-row";
import type { EquipmentPool } from "../use-equipment-pool";

type Props = {
   pool: EquipmentPool;
   adultCount: number;
   maxTicketCount: number;
   onAdjustChildCount: (delta: 1 | -1) => void;
   onSetTicketCount: (value: number) => void;
};

export function TicketTypeCard({
   pool,
   adultCount,
   maxTicketCount,
   onAdjustChildCount,
   onSetTicketCount,
}: Props) {
   const { t } = useTranslation();

   function addAdult() {
      onSetTicketCount(pool.ticketCount + 1);
   }

   function removeAdult() {
      if (adultCount <= 0) return;
      onSetTicketCount(pool.ticketCount - 1);
   }

   function addChild() {
      onSetTicketCount(pool.ticketCount + 1);
      onAdjustChildCount(1);
   }

   function removeChild() {
      if (pool.childCount <= 0) return;
      onAdjustChildCount(-1);
      onSetTicketCount(pool.ticketCount - 1);
   }

   return (
      <Card className="p-6 sm:p-8 card-shadow">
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
               onIncrement={addAdult}
               onDecrement={removeAdult}
               incrementDisabled={pool.ticketCount >= maxTicketCount}
               decrementDisabled={adultCount <= 0}
            />
            <GearListRow
               icon={<Baby className="w-4.5 h-4.5" />}
               label={t("booking.ticketType.children")}
               sub={t("booking.ticketType.childrenSub")}
               count={pool.childCount}
               onIncrement={addChild}
               onDecrement={removeChild}
               incrementDisabled={pool.ticketCount >= maxTicketCount}
               decrementDisabled={pool.childCount <= 0}
            />
         </div>
      </Card>
   );
}
