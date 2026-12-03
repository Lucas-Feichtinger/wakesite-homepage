import { GraduationCap, Shirt, Waves } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatEuroAmount } from "../../../utils/currency";
import { Card } from "../../../components/ui";
import { SectionTitle } from "./section-title";
import { BoardIcon } from "./board-icon";
import { GearListRow } from "./gear-list-row";
import type { EquipmentPool } from "../use-equipment-pool";
import type { AddonPrices } from "../booking-details/use-addon-prices";

type Props = {
   pool: EquipmentPool;
   ownBoardCount: number;
   addonPrices: AddonPrices;
   onAdjustBoard: (kind: "beginner" | "pro", delta: 1 | -1) => void;
   onAdjustOwnBoard: (delta: 1 | -1) => void;
   onAdjustWetsuit: (delta: 1 | -1) => void;
   onAdjustCoaching: (delta: 1 | -1) => void;
   onAdjustFoil: (delta: 1 | -1) => void;
};

export function EquipmentPoolCard({
   pool,
   ownBoardCount,
   addonPrices,
   onAdjustBoard,
   onAdjustOwnBoard,
   onAdjustWetsuit,
   onAdjustCoaching,
   onAdjustFoil,
}: Props) {
   const { t } = useTranslation();

   return (
      <Card className="p-6 sm:p-8 h-full card-shadow">
         <SectionTitle>{t("booking.equipment.title")}</SectionTitle>

         <div className="divide-y divide-border">
            <GearListRow
               icon={<BoardIcon className="w-4.5 h-4.5" />}
               label={t("booking.equipment.ownBoard")}
               sub={t("booking.equipment.ownBoardSub")}
               count={ownBoardCount}
               onIncrement={() => onAdjustOwnBoard(1)}
               onDecrement={() => onAdjustOwnBoard(-1)}
               incrementDisabled={
                  pool.beginnerBoardCount + pool.proBoardCount <= 0
               }
               decrementDisabled={ownBoardCount <= 0}
            />
            <GearListRow
               icon={<BoardIcon className="w-4.5 h-4.5" />}
               label={t("booking.equipment.beginnerBoard")}
               sub={t("booking.equipment.surchargeSub", {
                  price: formatEuroAmount(addonPrices.boardBeginner),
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
                  price: formatEuroAmount(addonPrices.boardPro),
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
                  price: formatEuroAmount(addonPrices.wetsuit),
               })}
               count={pool.wetsuitCount}
               onIncrement={() => onAdjustWetsuit(1)}
               onDecrement={() => onAdjustWetsuit(-1)}
               incrementDisabled={pool.wetsuitCount >= pool.ticketCount}
               decrementDisabled={pool.wetsuitCount <= 0}
            />
            <GearListRow
               icon={<GraduationCap className="w-4.5 h-4.5" />}
               label={t("booking.equipment.coaching")}
               sub={t("booking.equipment.coachingSub", {
                  price: formatEuroAmount(addonPrices.coaching),
               })}
               count={pool.coachingCount}
               onIncrement={() => onAdjustCoaching(1)}
               onDecrement={() => onAdjustCoaching(-1)}
               incrementDisabled={pool.coachingCount >= pool.ticketCount}
               decrementDisabled={pool.coachingCount <= 0}
            />
            <GearListRow
               icon={<Waves className="w-4.5 h-4.5" />}
               label={t("booking.equipment.foil")}
               sub={t("booking.equipment.foilSub", {
                  price: formatEuroAmount(addonPrices.foil),
               })}
               count={pool.foilCount}
               onIncrement={() => onAdjustFoil(1)}
               onDecrement={() => onAdjustFoil(-1)}
               incrementDisabled={pool.foilCount >= pool.ticketCount}
               decrementDisabled={pool.foilCount <= 0}
            />
         </div>
      </Card>
   );
}
