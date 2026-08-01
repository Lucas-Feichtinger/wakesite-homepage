import { Shirt } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../../../components/ui";
import { SectionTitle } from "./section-title";
import { BoardIcon } from "./board-icon";
import { GearListRow } from "./gear-list-row";
import { CARD_SHADOW } from "./booking-shared";
import type { EquipmentPool } from "../use-equipment-pool";
import type { AddonPrices } from "./use-addon-prices";

type Props = {
   pool: EquipmentPool;
   ownBoardCount: number;
   addonPrices: AddonPrices;
   onAdjustBoard: (kind: "beginner" | "pro", delta: 1 | -1) => void;
   onAdjustOwnBoard: (delta: 1 | -1) => void;
   onAdjustWetsuit: (delta: 1 | -1) => void;
};

export function EquipmentPoolCard({
   pool,
   ownBoardCount,
   addonPrices,
   onAdjustBoard,
   onAdjustOwnBoard,
   onAdjustWetsuit,
}: Props) {
   const { t } = useTranslation();

   return (
      <Card className={`p-6 sm:p-8 h-full ${CARD_SHADOW}`}>
         <SectionTitle>{t("booking.equipment.title")}</SectionTitle>

         <div className="divide-y divide-border">
            <GearListRow
               icon={<BoardIcon className="w-4.5 h-4.5" />}
               label={t("booking.equipment.ownBoard")}
               sub={t("booking.equipment.ownBoardSub")}
               count={ownBoardCount}
               onIncrement={() => onAdjustOwnBoard(1)}
               onDecrement={() => onAdjustOwnBoard(-1)}
               incrementDisabled={pool.beginnerBoardCount + pool.proBoardCount <= 0}
               decrementDisabled={ownBoardCount <= 0}
            />
            <GearListRow
               icon={<BoardIcon className="w-4.5 h-4.5" />}
               label={t("booking.equipment.beginnerBoard")}
               sub={t("booking.equipment.surchargeSub", {
                  price: addonPrices.boardBeginner,
               })}
               count={pool.beginnerBoardCount}
               onIncrement={() => onAdjustBoard("beginner", 1)}
               onDecrement={() => onAdjustBoard("beginner", -1)}
               incrementDisabled={ownBoardCount <= 0}
               decrementDisabled={pool.beginnerBoardCount <= 0}
            />
            <GearListRow
               icon={<BoardIcon className="w-4.5 h-4.5" />}
               label={t("booking.equipment.proBoard")}
               sub={t("booking.equipment.surchargeSub", {
                  price: addonPrices.boardPro,
               })}
               count={pool.proBoardCount}
               onIncrement={() => onAdjustBoard("pro", 1)}
               onDecrement={() => onAdjustBoard("pro", -1)}
               incrementDisabled={ownBoardCount <= 0}
               decrementDisabled={pool.proBoardCount <= 0}
            />
            <GearListRow
               icon={<Shirt className="w-4.5 h-4.5" />}
               label={t("booking.equipment.wetsuit")}
               sub={t("booking.equipment.wetsuitSub", {
                  price: addonPrices.wetsuit,
               })}
               count={pool.wetsuitCount}
               onIncrement={() => onAdjustWetsuit(1)}
               onDecrement={() => onAdjustWetsuit(-1)}
               incrementDisabled={pool.wetsuitCount >= pool.ticketCount}
               decrementDisabled={pool.wetsuitCount <= 0}
            />
         </div>
      </Card>
   );
}
