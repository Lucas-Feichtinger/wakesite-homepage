import { useState } from "react";
import type { TicketGearRequest } from "./booking-dto";

export type EquipmentPool = {
   ticketCount: number;
   childCount: number;
   beginnerBoardCount: number;
   proBoardCount: number;
   wetsuitCount: number;
   coachingCount: number;
   foilCount: number;
};

const MIN_COUNT = 1;

/**
 * Manages gear as one shared pool across the whole party instead of per-ticket:
 * `beginnerBoardCount` + `proBoardCount` + (derived) own-board count always add up to
 * `ticketCount`, so the three board categories act as one 3-way split rather than
 * independent counters. `adjustOwnBoard` moves a unit back and forth from the cheaper
 * paid category (Beginner) so every control stays a simple, always-valid +/- stepper.
 * `childCount` follows the same idea for ticket type — (derived) adult count is always
 * `ticketCount - childCount`, so Erwachsene/Kinder act as one 2-way split.
 *
 * The whole return value is passed as-is to `BookingPricePreview`'s `equipment` prop, so
 * adding or renaming fields here changes that component's contract.
 */
export function useEquipmentPool(maxCount: number) {
   const [pool, setPool] = useState<EquipmentPool>({
      ticketCount: 1,
      childCount: 0,
      beginnerBoardCount: 0,
      proBoardCount: 0,
      wetsuitCount: 0,
      coachingCount: 0,
      foilCount: 0,
   });

   function setTicketCount(value: number) {
      const clamped = Math.min(maxCount, Math.max(MIN_COUNT, value));
      setPool((prev) => {
         const beginnerBoardCount = Math.min(prev.beginnerBoardCount, clamped);
         const proBoardCount = Math.min(
            prev.proBoardCount,
            clamped - beginnerBoardCount,
         );
         return {
            ...prev,
            ticketCount: clamped,
            beginnerBoardCount,
            proBoardCount,
            wetsuitCount: Math.min(prev.wetsuitCount, clamped),
            coachingCount: Math.min(prev.coachingCount, clamped),
            foilCount: Math.min(prev.foilCount, clamped),
            childCount: Math.min(prev.childCount, clamped),
         };
      });
   }

   function adjustChildCount(delta: 1 | -1) {
      setPool((prev) => {
         const next = prev.childCount + delta;
         if (next < 0 || next > prev.ticketCount) return prev;
         return { ...prev, childCount: next };
      });
   }

   function adjustBoard(kind: "beginner" | "pro", delta: 1 | -1) {
      setPool((prev) => {
         const key = kind === "beginner" ? "beginnerBoardCount" : "proBoardCount";
         const ownCount =
            prev.ticketCount - prev.beginnerBoardCount - prev.proBoardCount;
         if (delta > 0 && ownCount <= 0) return prev;
         if (delta < 0 && prev[key] <= 0) return prev;
         return { ...prev, [key]: prev[key] + delta };
      });
   }

   function adjustOwnBoard(delta: 1 | -1) {
      setPool((prev) => {
         const ownCount =
            prev.ticketCount - prev.beginnerBoardCount - prev.proBoardCount;
         if (delta > 0) {
            if (prev.beginnerBoardCount > 0) {
               return { ...prev, beginnerBoardCount: prev.beginnerBoardCount - 1 };
            }
            if (prev.proBoardCount > 0) {
               return { ...prev, proBoardCount: prev.proBoardCount - 1 };
            }
            return prev;
         }
         if (ownCount <= 0) return prev;
         return { ...prev, beginnerBoardCount: prev.beginnerBoardCount + 1 };
      });
   }

   function adjustWetsuit(delta: 1 | -1) {
      setPool((prev) => {
         const next = prev.wetsuitCount + delta;
         if (next < 0 || next > prev.ticketCount) return prev;
         return { ...prev, wetsuitCount: next };
      });
   }

   function adjustCoaching(delta: 1 | -1) {
      setPool((prev) => {
         const next = prev.coachingCount + delta;
         if (next < 0 || next > prev.ticketCount) return prev;
         return { ...prev, coachingCount: next };
      });
   }

   function adjustFoil(delta: 1 | -1) {
      setPool((prev) => {
         const next = prev.foilCount + delta;
         if (next < 0 || next > prev.ticketCount) return prev;
         return { ...prev, foilCount: next };
      });
   }

   const ownBoardCount =
      pool.ticketCount - pool.beginnerBoardCount - pool.proBoardCount;
   const adultCount = pool.ticketCount - pool.childCount;

   return {
      pool,
      ownBoardCount,
      adultCount,
      maxTicketCount: maxCount,
      setTicketCount,
      adjustChildCount,
      adjustBoard,
      adjustOwnBoard,
      adjustWetsuit,
      adjustCoaching,
      adjustFoil,
   };
}

/** Derives the per-ticket request array the booking APIs expect from the pooled totals. */
export function buildTicketRequests(
   pool: EquipmentPool,
   ownBoardCount: number,
): TicketGearRequest[] {
   const boards: Array<"pro" | "beginner" | "none"> = [
      ...Array(pool.proBoardCount).fill("pro"),
      ...Array(pool.beginnerBoardCount).fill("beginner"),
      ...Array(ownBoardCount).fill("none"),
   ];

   return boards.map((boardChoice, i) => ({
      boardChoice,
      wetsuit: i < pool.wetsuitCount,
      coaching: i < pool.coachingCount,
      foil: i < pool.foilCount,
      ticketType: i < pool.childCount ? "CHILD" : "ADULT",
   }));
}
