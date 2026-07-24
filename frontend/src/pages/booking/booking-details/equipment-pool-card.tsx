import { Shirt } from "lucide-react";
import { Card } from "../../../components/ui";
import { SectionTitle } from "./section-title";
import { BoardIcon } from "./board-icon";
import { GearListRow } from "./gear-list-row";
import { CARD_SHADOW, GEAR_PRICES } from "./booking-shared";
import type { EquipmentPool, TicketType } from "../use-equipment-pool";

type Props = {
   pool: EquipmentPool;
   ownBoardCount: number;
   onSetTicketType: (value: TicketType) => void;
   onAdjustBoard: (kind: "beginner" | "pro", delta: 1 | -1) => void;
   onAdjustOwnBoard: (delta: 1 | -1) => void;
   onAdjustWetsuit: (delta: 1 | -1) => void;
};

export function EquipmentPoolCard({
   pool,
   ownBoardCount,
   onSetTicketType,
   onAdjustBoard,
   onAdjustOwnBoard,
   onAdjustWetsuit,
}: Props) {
   const paidBoardCount = pool.beginnerBoardCount + pool.proBoardCount;

   return (
      <Card className={`p-6 sm:p-8 h-full ${CARD_SHADOW}`}>
         <SectionTitle>Ausrüstung</SectionTitle>

         <div className="grid grid-cols-2 gap-2 mb-1">
            {(["ADULT", "CHILD"] as const).map((type) => {
               const active = pool.ticketType === type;
               return (
                  <button
                     key={type}
                     type="button"
                     onClick={() => onSetTicketType(type)}
                     className={`rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors ${
                        active
                           ? "border-primary bg-secondary text-foreground"
                           : "border-border bg-white text-muted-foreground hover:border-primary/40"
                     }`}
                  >
                     {type === "ADULT" ? "Erwachsener" : "Kind"}
                  </button>
               );
            })}
         </div>

         <div className="divide-y divide-border">
            <GearListRow
               icon={<BoardIcon className="w-4.5 h-4.5" />}
               label="Eigenes Board"
               sub="Selbst mitbringen · inklusive"
               count={ownBoardCount}
               onIncrement={() => onAdjustOwnBoard(1)}
               onDecrement={() => onAdjustOwnBoard(-1)}
               incrementDisabled={paidBoardCount <= 0}
               decrementDisabled={ownBoardCount <= 0}
            />
            <GearListRow
               icon={<BoardIcon className="w-4.5 h-4.5" />}
               label="Beginner Board"
               sub={`+€${GEAR_PRICES.boardBeginner} Aufpreis`}
               count={pool.beginnerBoardCount}
               onIncrement={() => onAdjustBoard("beginner", 1)}
               onDecrement={() => onAdjustBoard("beginner", -1)}
               incrementDisabled={ownBoardCount <= 0}
               decrementDisabled={pool.beginnerBoardCount <= 0}
            />
            <GearListRow
               icon={<BoardIcon className="w-4.5 h-4.5" />}
               label="Pro Board"
               sub={`+€${GEAR_PRICES.boardPro} Aufpreis`}
               count={pool.proBoardCount}
               onIncrement={() => onAdjustBoard("pro", 1)}
               onDecrement={() => onAdjustBoard("pro", -1)}
               incrementDisabled={ownBoardCount <= 0}
               decrementDisabled={pool.proBoardCount <= 0}
            />
            <GearListRow
               icon={<Shirt className="w-4.5 h-4.5" />}
               label="Neoprenanzug"
               sub={`+€${GEAR_PRICES.wetsuit} · Alle Größen verfügbar`}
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
